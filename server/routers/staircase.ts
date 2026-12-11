import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { conversations, InsertConversation } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import {
  initializeStaircaseState,
  getNextStep,
  getStepDescription,
  getStaircaseProgress,
  getStepQuestions,
  getStepSystemPrompt,
  updateStaircaseState,
  getStaircaseSummary,
  type StaircaseStep,
  type StaircaseState,
} from "../services/aiStaircaseLogic";
import { STAIRCASE_PROMPTS } from "../prompts/staircasePrompts";
import { processModeAwareChat } from "../services/modeAwareChatService";

export const staircaseRouter = router({
  /**
   * Initialize staircase flow for a user
   */
  initializeFlow: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const state = initializeStaircaseState();
      
      // Save initial state to conversation messages
      const db = await getDb();
      if (db) {
        await db.insert(conversations).values({
          userId: ctx.user.id,
          title: "Escadinha de Vendas",
          flowType: "staircase",
          messages: JSON.stringify({ staircase: state }),
          createdAt: new Date(),
          updatedAt: new Date(),
          lastAccessedAt: new Date(),
        } as InsertConversation);
      }
      
      return {
        success: true,
        state,
        nextQuestion: getStepQuestions(state.currentStep)[0],
      };
    } catch (error) {
      console.error("Error initializing staircase flow:", error);
      throw error;
    }
  }),

  /**
   * Get current step information
   */
  getCurrentStep: protectedProcedure
    .input(z.object({ conversationId: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get conversation messages
        let context: any = null;
        if (input.conversationId) {
          const conversation = await db
            .select()
            .from(conversations)
            .where(eq(conversations.id, input.conversationId))
            .limit(1);
          
          if (conversation.length > 0 && conversation[0].messages) {
            context = JSON.parse(conversation[0].messages);
          }
        }

        const state: StaircaseState = context?.staircase || initializeStaircaseState();

        // Get mode-specific prompt based on current step
        const modeMap: Record<StaircaseStep, keyof typeof STAIRCASE_PROMPTS> = {
          "offer_structure": "destroyerOffer",
          "viral_content": "viralContent",
          "paid_ads": "salesScript",
          "conversation_analysis": "conversationAnalysis",
          "data_analysis": "dataAnalysis",
        };

        const currentMode = modeMap[state.currentStep];
        const modePrompt = STAIRCASE_PROMPTS[currentMode];

        return {
          currentStep: state.currentStep,
          stepDescription: getStepDescription(state.currentStep),
          progress: getStaircaseProgress(state.currentStep),
          questions: modePrompt.initialQuestions,
          completedSteps: state.completedSteps,
          systemPrompt: modePrompt.systemPrompt,
          mode: currentMode,
          prohibitedQuestions: modePrompt.prohibitedQuestions,
        };
      } catch (error) {
        console.error("Error getting current step:", error);
        throw error;
      }
    }),

  /**
   * Proceed to next step
   */
  proceedToNextStep: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        stepData: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get current conversation
        const conversation = await db
          .select()
          .from(conversations)
          .where(eq(conversations.id, input.conversationId))
          .limit(1);

        if (conversation.length === 0) {
          throw new Error("Conversation not found");
        }

        // Parse current state
        let context: any = {};
        if (conversation[0].messages) {
          context = JSON.parse(conversation[0].messages);
        }

        let state: StaircaseState = context.staircase || initializeStaircaseState();

        // Update state with step data
        if (input.stepData) {
          state = updateStaircaseState(state, input.stepData);
        } else {
          // Just move to next step
          const nextStep = getNextStep(state.currentStep);
          if (!state.completedSteps.includes(state.currentStep)) {
            state.completedSteps.push(state.currentStep);
          }
          state.currentStep = nextStep;
        }

        // Save updated state
        await db
          .update(conversations)
          .set({
            messages: JSON.stringify({ ...context, staircase: state }),
            updatedAt: new Date(),
          })
          .where(eq(conversations.id, input.conversationId));

        return {
          success: true,
          state,
          nextQuestion: getStepQuestions(state.currentStep)[0],
          summary: getStaircaseSummary(state),
        };
      } catch (error) {
        console.error("Error proceeding to next step:", error);
        throw error;
      }
    }),

  /**
   * Get staircase summary
   */
  getSummary: protectedProcedure
    .input(z.object({ conversationId: z.number() }))
    .query(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const conversation = await db
          .select()
          .from(conversations)
          .where(eq(conversations.id, input.conversationId))
          .limit(1);

        if (conversation.length === 0) {
          throw new Error("Conversation not found");
        }

        let context: any = {};
        if (conversation[0].messages) {
          context = JSON.parse(conversation[0].messages);
        }

        const state: StaircaseState = context.staircase || initializeStaircaseState();

        return {
          summary: getStaircaseSummary(state),
          progress: getStaircaseProgress(state.currentStep),
          completedSteps: state.completedSteps,
          currentStep: state.currentStep,
        };
      } catch (error) {
        console.error("Error getting summary:", error);
        throw error;
      }
    }),

  /**
   * Reset staircase flow
   */
  resetFlow: protectedProcedure
    .input(z.object({ conversationId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const newState = initializeStaircaseState();

        await db
          .update(conversations)
          .set({
            messages: JSON.stringify({ staircase: newState }),
            updatedAt: new Date(),
          })
          .where(eq(conversations.id, input.conversationId));

        return {
          success: true,
          state: newState,
        };
      } catch (error) {
        console.error("Error resetting flow:", error);
        throw error;
      }
    }),

  /**
   * Send message with mode-aware chat in staircase context
   */
  sendModeAwareMessage: protectedProcedure
    .input(
      z.object({
        conversationId: z.number(),
        message: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        // Get current conversation
        const conversation = await db
          .select()
          .from(conversations)
          .where(eq(conversations.id, input.conversationId))
          .limit(1);

        if (conversation.length === 0) {
          throw new Error("Conversation not found");
        }

        // Parse current state
        let context: any = {};
        if (conversation[0].messages) {
          context = JSON.parse(conversation[0].messages);
        }

        const state: StaircaseState = context.staircase || initializeStaircaseState();

        // Map step to mode
        const modeMap: Record<StaircaseStep, keyof typeof STAIRCASE_PROMPTS> = {
          "offer_structure": "destroyerOffer",
          "viral_content": "viralContent",
          "paid_ads": "salesScript",
          "conversation_analysis": "conversationAnalysis",
          "data_analysis": "dataAnalysis",
        };

        const currentMode = modeMap[state.currentStep];

        // Get conversation messages
        const messages = context.messages || [];
        const chatMessages = [
          ...messages,
          { role: "user" as const, content: input.message },
        ];

        // Process with mode-aware chat
        const response = await processModeAwareChat({
          messages: chatMessages,
          conversationId: input.conversationId,
          forceMode: currentMode,
          currentStep: state.currentStep,
        });

        // Save updated conversation with new messages
        const updatedMessages = [
          ...chatMessages,
          { role: "assistant" as const, content: response.message },
        ];

        await db
          .update(conversations)
          .set({
            messages: JSON.stringify({
              ...context,
              staircase: state,
              messages: updatedMessages,
            }),
            updatedAt: new Date(),
          })
          .where(eq(conversations.id, input.conversationId));

        return {
          success: true,
          message: response.message,
          mode: response.mode,
          warnings: response.warnings,
          prohibitedQuestions: response.prohibitedQuestions,
        };
      } catch (error) {
        console.error("Error sending mode-aware message:", error);
        throw error;
      }
    }),
});

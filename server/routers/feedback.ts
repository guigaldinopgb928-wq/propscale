import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  submitMessageFeedback,
  getFeedbackByMode,
  getFeedbackStats,
  deleteFeedback,
  getAllFeedback,
} from "../db";

export const feedbackRouter = router({
  /**
   * Submit feedback on an AI response
   */
  submitFeedback: protectedProcedure
    .input(
      z.object({
        messageId: z.string().min(1),
        conversationId: z.number().optional(),
        mode: z.string().min(1),
        rating: z.enum(["positive", "negative"]),
        comment: z.string().optional(),
        responseContent: z.string().optional(),
        userMessage: z.string().optional(),
        responseTime: z.number().optional(),
        confidence: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await submitMessageFeedback(ctx.user.id, {
          messageId: input.messageId,
          conversationId: input.conversationId,
          mode: input.mode,
          rating: input.rating,
          comment: input.comment,
          responseContent: input.responseContent,
          userMessage: input.userMessage,
          responseTime: input.responseTime,
          confidence: input.confidence,
        });

        return {
          success: true,
          feedbackId: (result as any)?.insertId,
        };
      } catch (error) {
        console.error("[Feedback] Failed to submit feedback:", error);
        throw error;
      }
    }),

  /**
   * Get feedback for a specific mode
   */
  getFeedbackByMode: protectedProcedure
    .input(
      z.object({
        mode: z.string().min(1),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const feedback = await getFeedbackByMode(
          ctx.user.id,
          input.mode,
          input.limit,
          input.offset
        );

        return {
          success: true,
          data: feedback,
          count: feedback.length,
        };
      } catch (error) {
        console.error("[Feedback] Failed to get feedback:", error);
        throw error;
      }
    }),

  /**
   * Get feedback statistics for the user
   */
  getFeedbackStats: protectedProcedure.query(async ({ ctx }) => {
    try {
      const stats = await getFeedbackStats(ctx.user.id);

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      console.error("[Feedback] Failed to get stats:", error);
      throw error;
    }
  }),

  /**
   * Delete a feedback entry
   */
  deleteFeedback: protectedProcedure
    .input(
      z.object({
        feedbackId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const success = await deleteFeedback(input.feedbackId, ctx.user.id);

        return {
          success,
        };
      } catch (error) {
        console.error("[Feedback] Failed to delete feedback:", error);
        throw error;
      }
    }),

  /**
   * Get all feedback for the user
   */
  getAllFeedback: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(100),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const feedback = await getAllFeedback(
          ctx.user.id,
          input.limit,
          input.offset
        );

        return {
          success: true,
          data: feedback,
          count: feedback.length,
        };
      } catch (error) {
        console.error("[Feedback] Failed to get all feedback:", error);
        throw error;
      }
    }),
});

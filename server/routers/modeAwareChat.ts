/**
 * Mode-Aware Chat Router
 * 
 * tRPC procedures for mode-aware chat with specialized prompts
 */

import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { processModeAwareChat, getInitialQuestionsForMode, getModeSummary } from "../services/modeAwareChatService";
import { STAIRCASE_PROMPTS } from "../prompts/staircasePrompts";

export const modeAwareChatRouter = router({
  /**
   * Send a message with mode detection and specialized prompts
   */
  sendMessage: protectedProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["system", "user", "assistant"]),
            content: z.string(),
          })
        ),
        conversationId: z.number().optional(),
        forceMode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]).optional(),
        currentStep: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const response = await processModeAwareChat({
          messages: input.messages,
          conversationId: input.conversationId,
          forceMode: input.forceMode,
          currentStep: input.currentStep,
        });

        return {
          success: true,
          message: response.message,
          mode: response.mode,
          modeSummary: response.mode ? getModeSummary(response.mode) : null,
          warnings: response.warnings,
          prohibitedQuestions: response.prohibitedQuestions,
        };
      } catch (error) {
        console.error("Error in mode-aware chat:", error);
        return {
          success: false,
          message: "Desculpe, ocorreu um erro ao processar sua mensagem.",
          mode: null,
          warnings: ["Erro ao processar"],
        };
      }
    }),

  /**
   * Get initial questions for a specific mode
   */
  getInitialQuestions: protectedProcedure
    .input(
      z.object({
        mode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]),
      })
    )
    .query(({ input }) => {
      try {
        const questions = getInitialQuestionsForMode(input.mode);
        return {
          success: true,
          questions,
          mode: input.mode,
          modeSummary: getModeSummary(input.mode),
        };
      } catch (error) {
        console.error("Error getting initial questions:", error);
        return {
          success: false,
          questions: [],
          error: "Erro ao obter perguntas iniciais",
        };
      }
    }),

  /**
   * Get all available modes with their descriptions
   */
  getAvailableModes: protectedProcedure.query(() => {
    const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;

    return {
      success: true,
      modes: modes.map((mode) => ({
        id: mode,
        name: getModeSummary(mode),
        description: STAIRCASE_PROMPTS[mode].systemPrompt.substring(0, 150) + "...",
      })),
    };
  }),

  /**
   * Get mode summary
   */
  getModeSummary: protectedProcedure
    .input(
      z.object({
        mode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]).nullable(),
      })
    )
    .query(({ input }) => {
      return {
        success: true,
        summary: getModeSummary(input.mode),
      };
    }),

  /**
   * Get prohibited questions for a mode
   */
  getProhibitedQuestions: protectedProcedure
    .input(
      z.object({
        mode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]),
      })
    )
    .query(({ input }) => {
      try {
        const modePrompt = STAIRCASE_PROMPTS[input.mode];
        return {
          success: true,
          prohibitedQuestions: modePrompt.prohibitedQuestions,
          mode: input.mode,
        };
      } catch (error) {
        console.error("Error getting prohibited questions:", error);
        return {
          success: false,
          prohibitedQuestions: [],
          error: "Erro ao obter perguntas proibidas",
        };
      }
    }),

  /**
   * Validate if a response matches the expected mode
   */
  validateResponse: protectedProcedure
    .input(
      z.object({
        mode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]),
        response: z.string(),
      })
    )
    .mutation(({ input }) => {
      try {
        const { validateStepResponse } = require("../services/contextPreservation");
        const validation = validateStepResponse(input.mode, input.response);

        return {
          success: true,
          isValid: validation.isValid,
          warnings: validation.warnings,
          mode: input.mode,
        };
      } catch (error) {
        console.error("Error validating response:", error);
        return {
          success: false,
          isValid: false,
          warnings: ["Erro ao validar resposta"],
        };
      }
    }),

  /**
   * Get system prompt for a specific mode
   */
  getSystemPrompt: protectedProcedure
    .input(
      z.object({
        mode: z.enum([
          "destroyerOffer",
          "viralContent",
          "conversationAnalysis",
          "salesScript",
          "dataAnalysis",
          "proposal",
        ]),
      })
    )
    .query(({ input }) => {
      try {
        const modePrompt = STAIRCASE_PROMPTS[input.mode];
        return {
          success: true,
          systemPrompt: modePrompt.systemPrompt,
          mode: input.mode,
        };
      } catch (error) {
        console.error("Error getting system prompt:", error);
        return {
          success: false,
          systemPrompt: "",
          error: "Erro ao obter prompt do sistema",
        };
      }
    }),
});

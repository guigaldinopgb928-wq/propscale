/**
 * Prompt Management Router
 */

import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { promptTemplates, getPromptTemplate } from "../prompt-templates";
import { contentVariationEngine } from "../content-variation";
import { invokeLLM } from "../_core/llm";

export const promptManagementRouter = router({
  getPromptTemplates: publicProcedure.query(async () => {
    return Object.values(promptTemplates).map((template) => ({
      id: template.id,
      mode: template.mode,
      name: template.name,
      description: template.description,
    }));
  }),

  getPromptTemplate: publicProcedure
    .input(z.object({ mode: z.string() }))
    .query(async ({ input }) => {
      const template = getPromptTemplate(input.mode);
      if (!template) {
        throw new Error(`Prompt template not found for mode: ${input.mode}`);
      }
      return template;
    }),

  getVariationPatterns: publicProcedure
    .input(z.object({ mode: z.string() }))
    .query(async ({ input }) => {
      return contentVariationEngine.getVariationPatterns(input.mode);
    }),

  generateContent: protectedProcedure
    .input(
      z.object({
        mode: z.string(),
        userInput: z.string(),
        context: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const template = getPromptTemplate(input.mode);
      if (!template) {
        throw new Error(`Prompt template not found for mode: ${input.mode}`);
      }

      // Get variation patterns
      const variations = contentVariationEngine.getVariationPatterns(input.mode);

      // Build enhanced prompt
      let userPrompt = template.userPromptTemplate;
      if (input.context) {
        Object.entries(input.context).forEach(([key, value]) => {
          userPrompt = userPrompt.replace(`{${key}}`, String(value));
        });
      }

      userPrompt += "\n\n" + input.userInput;

      // Get variation for this request
      const variationIndex = (ctx.user?.id || 0) % variations.length;
      const selectedVariation = variations[variationIndex];

      // Add variation instruction
      const enhancedPrompt = `${userPrompt}\n\nABORDAGEM PARA ESTA RESPOSTA:\n${selectedVariation}\n\nREGRA CRÍTICA: Gere conteúdo COMPLETAMENTE ÚNICO e DIFERENTE. Varie: estrutura, exemplos, linguagem, ângulo, dados usados. Nunca repita frases ou estruturas já utilizadas.`;

      // Generate content using LLM
      const params = {
        messages: [
          {
            role: "system" as const,
            content: template.systemPrompt,
          },
          {
            role: "user" as const,
            content: enhancedPrompt,
          },
        ],
      };

      const response = await invokeLLM(params);

      const messageContent = response.choices[0]?.message?.content;
      const generatedContent = typeof messageContent === "string" ? messageContent : "Erro ao gerar conteúdo";

      // Validate coherence
      const isCoherent = contentVariationEngine.validateCoherence(input.userInput, generatedContent);

      // Track response
      contentVariationEngine.trackResponse(ctx.user?.id || 0, input.mode, generatedContent);

      // Get stats
      const stats = contentVariationEngine.getStats(ctx.user?.id || 0, input.mode);

      return {
        content: generatedContent,
        mode: input.mode,
        template: template.name,
        variation: selectedVariation,
        isCoherent,
        stats,
      };
    }),

  getContentStats: protectedProcedure
    .input(z.object({ mode: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      if (input.mode) {
        return contentVariationEngine.getStats(ctx.user?.id || 0, input.mode);
      }

      const modes = Object.keys(promptTemplates);
      const allStats: Record<string, unknown> = {};

      modes.forEach((mode) => {
        allStats[mode] = contentVariationEngine.getStats(ctx.user?.id || 0, mode);
      });

      return allStats;
    }),

  getAvailableModes: publicProcedure.query(async () => {
    return Object.values(promptTemplates).map((template) => ({
      mode: template.mode,
      name: template.name,
      description: template.description,
    }));
  }),
});

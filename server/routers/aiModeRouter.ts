import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { invokeLLM } from "../_core/llm";
import { detectMode, getModePrompt, STAIRCASE_PROMPTS } from "../prompts/staircasePrompts";

/**
 * AI Mode Router
 * Routes user requests to the correct specialized AI mode
 * Each mode has unique prompts, questions, and behaviors
 */

export const aiModeRouter = router({
  /**
   * Detect which mode the user wants
   */
  detectMode: protectedProcedure
    .input(z.object({
      message: z.string(),
    }))
    .query(({ input }) => {
      const mode = detectMode(input.message);
      
      if (!mode) {
        return {
          mode: null,
          message: "Você quer:\n\n1. 🔥 Criar uma OFERTA DESTRUIDORA\n2. 📱 Criar CONTEÚDO VIRAL\n3. 💬 Análise de CONVERSA\n4. 📝 Criar ROTEIRO de venda\n5. 📊 Análise de DADOS\n6. 📋 Gerar PROPOSTA/CONTRATO",
        };
      }

      const prompt = getModePrompt(mode);
      return {
        mode,
        systemPrompt: prompt.systemPrompt,
        initialQuestions: prompt.initialQuestions,
        message: `Entendi! Vou ajudar você com ${mode === "destroyerOffer" ? "uma OFERTA DESTRUIDORA" : mode === "viralContent" ? "CONTEÚDO VIRAL" : mode === "conversationAnalysis" ? "ANÁLISE DE CONVERSA" : mode === "salesScript" ? "um ROTEIRO de venda" : mode === "dataAnalysis" ? "ANÁLISE DE DADOS" : "uma PROPOSTA"}.\n\nVou fazer perguntas ESPECÍFICAS para esta tarefa.`,
      };
    }),

  /**
   * Execute specialized mode with LLM
   */
  executeMode: protectedProcedure
    .input(z.object({
      mode: z.enum([
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ]),
      userInput: z.string(),
      conversationHistory: z.array(z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })).optional(),
    }))
    .mutation(async ({ input }) => {
      const modePrompt = getModePrompt(input.mode);

      // Build messages with mode-specific system prompt
      const messages = [
        {
          role: "system" as const,
          content: modePrompt.systemPrompt,
        },
        ...(input.conversationHistory || []),
        {
          role: "user" as const,
          content: input.userInput,
        },
      ];

      try {
        const response = await invokeLLM({
          messages,
        });

        const content = response.choices[0]?.message?.content;
        const contentString = typeof content === "string" ? content : "";

        return {
          success: true,
          mode: input.mode,
          response: contentString,
          nextQuestions: generateNextQuestions(input.mode, contentString),
        };
      } catch (error) {
        console.error(`[AI Mode Router] Error in ${input.mode}:`, error);
        throw error;
      }
    }),

  /**
   * Get initial questions for a mode
   */
  getInitialQuestions: protectedProcedure
    .input(z.object({
      mode: z.enum([
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ]),
    }))
    .query(({ input }) => {
      const modePrompt = getModePrompt(input.mode);
      return {
        mode: input.mode,
        questions: modePrompt.initialQuestions,
        systemPrompt: modePrompt.systemPrompt,
      };
    }),

  /**
   * Validate that user input is appropriate for the mode
   */
  validateModeInput: protectedProcedure
    .input(z.object({
      mode: z.enum([
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ]),
      userInput: z.string(),
    }))
    .query(({ input }) => {
      const modePrompt = getModePrompt(input.mode);
      const prohibitedKeywords = getProhibitedKeywords(input.mode);

      // Check if user input contains prohibited keywords
      const lowerInput = input.userInput.toLowerCase();
      const foundProhibited = prohibitedKeywords.filter((keyword) =>
        lowerInput.includes(keyword.toLowerCase())
      );

      if (foundProhibited.length > 0) {
        return {
          isValid: false,
          warning: `⚠️ Você está em modo "${input.mode}" mas mencionou: ${foundProhibited.join(", ")}. Isso não é relevante para esta tarefa.`,
          suggestion: `Foque em: ${modePrompt.initialQuestions[0]}`,
        };
      }

      return {
        isValid: true,
        message: "✅ Sua entrada é apropriada para este modo.",
      };
    }),

  /**
   * Get mode information and guidelines
   */
  getModeInfo: protectedProcedure
    .input(z.object({
      mode: z.enum([
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ]),
    }))
    .query(({ input }) => {
      const modePrompt = getModePrompt(input.mode);
      const modeNames: Record<string, string> = {
        destroyerOffer: "🔥 Oferta Destruidora",
        viralContent: "📱 Conteúdo Viral",
        conversationAnalysis: "💬 Análise de Conversa",
        salesScript: "📝 Roteiro de Venda",
        dataAnalysis: "📊 Análise de Dados",
        proposal: "📋 Proposta/Contrato",
      };

      return {
        mode: input.mode,
        name: modeNames[input.mode],
        systemPrompt: modePrompt.systemPrompt,
        initialQuestions: modePrompt.initialQuestions,
        prohibitedQuestions: modePrompt.prohibitedQuestions,
      };
    }),
});

/**
 * Helper: Generate next questions based on mode and response
 */
function generateNextQuestions(
  mode: string,
  response: string
): string[] {
  // This could be enhanced with more sophisticated logic
  // For now, return mode-specific follow-up questions
  const followUps: Record<string, string[]> = {
    destroyerOffer: [
      "Qual é o próximo passo para apresentar esta oferta?",
      "Como você quer estruturar o preço?",
      "Qual é o timing ideal para fazer o contato?",
    ],
    viralContent: [
      "Qual é o melhor horário para postar?",
      "Você quer criar múltiplas versões?",
      "Qual é a call-to-action específica?",
    ],
    conversationAnalysis: [
      "Como você quer recuperar este cliente?",
      "Qual é a próxima ação?",
      "Você quer treinar o roteiro?",
    ],
    salesScript: [
      "Você quer praticar este roteiro?",
      "Qual é a objeção mais difícil?",
      "Como você quer medir o sucesso?",
    ],
    dataAnalysis: [
      "Qual é a ação prioritária?",
      "Qual é o impacto esperado?",
      "Quando você quer implementar?",
    ],
    proposal: [
      "Você quer adicionar cláusulas especiais?",
      "Qual é o próximo passo?",
      "Você quer enviar agora?",
    ],
  };

  return followUps[mode] || [];
}

/**
 * Helper: Get prohibited keywords for a mode
 */
function getProhibitedKeywords(mode: string): string[] {
  const prohibited: Record<string, string[]> = {
    destroyerOffer: [
      "conversa",
      "whatsapp",
      "análise",
      "métricas",
      "roteiro",
      "viral",
    ],
    viralContent: [
      "conversa",
      "proposta",
      "contrato",
      "anúncio",
      "dados",
      "métricas",
    ],
    conversationAnalysis: [
      "viral",
      "proposta",
      "contrato",
      "preço",
      "anúncio",
      "dados",
    ],
    salesScript: [
      "análise",
      "conversa",
      "dados",
      "viral",
      "proposta",
      "contrato",
    ],
    dataAnalysis: [
      "conversa",
      "viral",
      "proposta",
      "contrato",
      "imóvel",
      "cliente",
    ],
    proposal: [
      "viral",
      "conversa",
      "dados",
      "análise",
      "roteiro",
      "anúncio",
    ],
  };

  return prohibited[mode] || [];
}

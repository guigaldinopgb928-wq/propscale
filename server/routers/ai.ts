import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { cacheService } from "../services/cacheService";
import { getSystemPrompt, getUserPrompt } from "../services/aiPrompts";
import { getRecentConversationContext, createConversation } from "../db";
import { getSystemPrompt as getNewSystemPrompt, buildContextFromConversations } from "../prompts";

// Retry logic with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      const errorMessage = lastError.message || "";
      const isRateLimitError =
        errorMessage.includes("429") ||
        errorMessage.includes("412") ||
        errorMessage.includes("rate limit");

      // Only retry on rate limit errors
      if (!isRateLimitError || attempt === maxRetries - 1) {
        throw lastError;
      }

      // Exponential backoff: 1s, 2s, 4s
      const delayMs = initialDelayMs * Math.pow(2, attempt);
      console.log(
        `[AI Router] Rate limited. Retrying in ${delayMs}ms (attempt ${attempt + 1}/${maxRetries})`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError || new Error("Max retries exceeded");
}

export const aiRouter = router({
  /**
   * Generate viral content based on property and user preferences
   * This procedure calls the LLM to generate creative narratives, titles, video structure, and posting strategy
   */
  generateViralContent: publicProcedure
    .input(
      z.object({
        contentType: z.enum(["venda", "aluguel", "projeto"]),
        state: z.string(),
        city: z.string(),
        attractions: z.string(),
        propertyStandard: z.enum(["minha-casa-minha-vida", "medio", "leilao-caixa", "luxo"]),
        value: z.string().optional(),
        clientOrigin: z.enum(["mesma-cidade", "outra-cidade", "outro-estado"]),
        clientNeeds: z.string(),
        contentGoal: z.enum(["seguidor", "anuncio", "autoridade"]),
        hasSite: z.boolean(),
        adPlatform: z.enum(["google-ads", "meta-ads", "ambos"]).optional(),
        postingPlatforms: z.enum(["instagram", "facebook", "tiktok", "combinado"]),
      })
    )
    .mutation(async ({ input }) => {
      // Check cache first
      const cached = await cacheService.get("generateViralContent", input);
      if (cached) {
        console.log("[AI Router] Returning cached viral content");
        return cached;
      }

      const systemPrompt = `Você é um especialista em marketing imobiliário de alto desempenho com 10+ anos de experiência. 
      Seu trabalho é ajudar corretores a criar conteúdo que VENDA imóveis e gere engajamento viral.
      
      IMPORTANTE: Gere conteúdo que:
      - Seja emocional e persuasivo
      - Use gatilhos psicológicos de vendas (urgência, escassez, prova social)
      - Seja otimizado para cada plataforma (Instagram, TikTok, Facebook)
      - Tenha um call-to-action claro e irresistível
      - Destaque os benefícios, não apenas as características
      
      Você deve gerar:
      1. Narrativas criativas que conectem emocionalmente
      2. Títulos impactantes com curiosidade e urgência
      3. Estrutura dinâmica do vídeo com gancho de 3s, desenvolvimento e CTA forte
      4. Apresentação criativa que transforme dados técnicos em emoção
      5. Estratégia de postagem otimizada por plataforma`;

      const userPrompt = `Gere conteúdo viral para um imóvel com as seguintes características:
      - Tipo: ${input.contentType === "venda" ? "Venda" : input.contentType === "aluguel" ? "Aluguel" : "Projeto"}
      - Localização: ${input.city}, ${input.state}
      - Atrativos: ${input.attractions}
      - Padrão: ${input.propertyStandard}
      - Valor: ${input.value || "A negociar"}
      - Origem do cliente: ${input.clientOrigin === "mesma-cidade" ? "Mesma cidade" : input.clientOrigin === "outra-cidade" ? "Outra cidade" : "Outro estado"}
      - Necessidades do cliente: ${input.clientNeeds}
      - Objetivo: ${input.contentGoal === "seguidor" ? "Ganhar seguidores" : input.contentGoal === "anuncio" ? "Anunciar/Vender" : "Gerar autoridade"}
      - Plataformas: ${input.postingPlatforms === "combinado" ? "Instagram, Facebook e TikTok" : input.postingPlatforms}
      
      Retorne um JSON com a seguinte estrutura:
      {
        "narrativas": ["narrativa 1", "narrativa 2", "narrativa 3"],
        "titulos": ["título 1", "título 2", "título 3"],
        "estruturaVideo": "descrição detalhada da estrutura",
        "informacoesCriativas": "como apresentar as informações de forma criativa",
        "estrategiaPostagem": {
          "melhorHorario": "horário recomendado",
          "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
          "dicas": "dicas específicas para a plataforma"
        }
      }`;

      try {
        const response = await retryWithBackoff(() =>
          invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            max_tokens: 3000,
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "viral_content_generation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    narrativas: {
                      type: "array",
                      items: { type: "string" },
                      description: "Múltiplas narrativas criativas",
                    },
                    titulos: {
                      type: "array",
                      items: { type: "string" },
                      description: "Títulos impactantes para o vídeo",
                    },
                    estruturaVideo: {
                      type: "string",
                      description: "Estrutura dinâmica do vídeo",
                    },
                    informacoesCriativas: {
                      type: "string",
                      description: "Como apresentar as informações de forma criativa",
                    },
                    estrategiaPostagem: {
                      type: "object",
                      properties: {
                        melhorHorario: { type: "string" },
                        hashtags: { type: "array", items: { type: "string" } },
                        dicas: { type: "string" },
                      },
                      required: ["melhorHorario", "hashtags", "dicas"],
                    },
                  },
                  required: [
                    "narrativas",
                    "titulos",
                    "estruturaVideo",
                    "informacoesCriativas",
                    "estrategiaPostagem",
                  ],
                  additionalProperties: false,
                },
              },
            },
          })
        );

        const content = response.choices[0]?.message.content;
        if (!content || typeof content !== "string") {
          throw new Error("No content generated from LLM");
        }

        const result = JSON.parse(content);
        
        // Cache the result for 1 hour
        await cacheService.set("generateViralContent", input, result, 60);
        console.log("[AI Router] Cached viral content for future use");
        
        return result;
      } catch (error) {
        console.error("[AI Router] Error generating viral content:", error);
        throw error;
      }
    }),

  /**
   * Analyze conversation with client
   */
  analyzeConversation: publicProcedure
    .input(
      z.object({
        howClientArrived: z.enum(["indicacao", "anuncio", "outro"]),
        conversationText: z.string(),
        isAudio: z.boolean().default(false),
      })
    )
    .mutation(async ({ input }) => {
      const systemPrompt = getSystemPrompt("conversation-analysis");
      const userPrompt = getUserPrompt("conversation-analysis", {
        conversation: input.conversationText,
        origin: input.howClientArrived,
        isAudio: input.isAudio,
      });

      try {
        const response = await retryWithBackoff(() =>
          invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            max_tokens: 2000,
          })
        );

        const content = response.choices[0]?.message.content;
        const analysisText = typeof content === "string" ? content : "Análise não disponível";
        return {
          analysis: analysisText,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[AI Router] Error analyzing conversation:", error);
        throw error;
      }
    }),

  /**
   * Generate killer offer based on property and client profile
   */
  generateKillerOffer: publicProcedure
    .input(
      z.object({
        propertyDetails: z.string(),
        propertyStandard: z.enum(["minha-casa-minha-vida", "medio", "leilao-caixa", "luxo"]),
        clientAge: z.string().optional(),
        clientGender: z.enum(["masculino", "feminino", "outro"]).optional(),
        clientStandard: z.enum(["baixo", "medio", "alto"]).optional(),
        propertyStrengths: z.string(),
        propertyWeaknesses: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const systemPrompt = getSystemPrompt("killer-offer");
      const userPrompt = getUserPrompt("killer-offer", {
        propertyDetails: input.propertyDetails,
        propertyStandard: input.propertyStandard,
        clientAge: input.clientAge,
        clientGender: input.clientGender,
        clientStandard: input.clientStandard,
        strengths: input.propertyStrengths,
        weaknesses: input.propertyWeaknesses,
      });

      try {
        const response = await retryWithBackoff(() =>
          invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            max_tokens: 2000,
          })
        );

        const content = response.choices[0]?.message.content;
        const offerText = typeof content === "string" ? content : "Oferta não disponível";
        return {
          offer: offerText,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[AI Router] Error generating killer offer:", error);
        throw error;
      }
    }),

  /**
   * Generate content with context from previous conversations
   * Supports both viral content and paid ads
   */
  generateContentWithContext: protectedProcedure
    .input(
      z.object({
        flowType: z.enum(["viralContent", "paidAds", "conversationAnalysis", "proposalAnalysis", "salesProcess"]),
        userMessage: z.string(),
        title: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Get recent conversation context
        const previousConversations = await getRecentConversationContext(ctx.user.id, input.flowType, 3);
        
        // Build context string from previous conversations
        const contextString = buildContextFromConversations(previousConversations);
        
        // Get specialized system prompt
        const systemPrompt = getNewSystemPrompt(input.flowType);
        
        // Combine system prompt with context
        const fullSystemPrompt = systemPrompt + contextString;
        
        // Call LLM with context
        const response = await retryWithBackoff(() =>
          invokeLLM({
            messages: [
              { role: "system", content: fullSystemPrompt },
              { role: "user", content: input.userMessage },
            ],
            max_tokens: 3000,
          })
        );

        const content = response.choices[0]?.message.content;
        const responseText = typeof content === "string" ? content : "Resposta não disponível";
        
        // Save conversation to database
        if (input.title) {
          await createConversation(ctx.user.id, {
            title: input.title,
            flowType: input.flowType,
            messages: JSON.stringify([
              { role: "user", content: input.userMessage },
              { role: "assistant", content: responseText },
            ]),
            summary: responseText.substring(0, 200) || null,
            status: "active",
          });
        }
        
        return {
          response: responseText,
          timestamp: new Date(),
          contextUsed: previousConversations.length > 0,
        };
      } catch (error) {
        console.error("[AI Router] Error generating content with context:", error);
        throw error;
      }
    }),

  /**
   * Save conversation to database for future context reuse
   */
  saveConversation: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        flowType: z.string(),
        messages: z.array(z.object({
          role: z.string(),
          content: z.string(),
        })),
        summary: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await createConversation(ctx.user.id, {
          title: input.title,
          flowType: input.flowType,
          messages: JSON.stringify(input.messages),
          summary: input.summary || null,
          status: "active",
        });
        
        return {
          success: true,
          conversationId: result?.id,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[AI Router] Error saving conversation:", error);
        throw error;
      }
    }),
});

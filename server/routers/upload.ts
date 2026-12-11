import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { invokeLLM } from "../_core/llm";

export const uploadRouter = router({
  /**
   * Upload and analyze property image
   * Stores image in S3 and returns URL + AI analysis
   */
  analyzePropertyImage: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded image
        mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
        propertyContext: z.string().optional(), // e.g., "luxury apartment in São Paulo"
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Decode base64 to buffer
        const buffer = Buffer.from(input.fileData, "base64");

        // Upload to S3
        const uploadPath = `property-images/${Date.now()}-${input.fileName}`;
        const { url, key } = await storagePut(uploadPath, buffer, input.mimeType);

        // Analyze image with LLM vision
        const systemPrompt = `Você é um especialista em análise de imóveis. 
        Analise a imagem fornecida e forneça insights detalhados sobre:
        1. Condição geral do imóvel
        2. Pontos fortes visíveis
        3. Pontos que precisam de melhoria
        4. Potencial de mercado
        5. Sugestões para melhor apresentação em anúncios`;

        const userPrompt = `Analise esta imagem de propriedade${input.propertyContext ? ` (${input.propertyContext})` : ""}.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: userPrompt,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: url,
                    detail: "high",
                  },
                },
              ],
            },
          ],
        });

        const analysis = response.choices[0]?.message.content;
        const analysisText = typeof analysis === "string" ? analysis : "Análise não disponível";

        return {
          imageUrl: url,
          imageKey: key,
          analysis: analysisText,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[Upload Router] Error analyzing property image:", error);
        throw error;
      }
    }),

  /**
   * Upload and analyze WhatsApp screenshot
   * Stores screenshot in S3 and returns URL + conversation analysis
   */
  analyzeWhatsAppScreenshot: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64 encoded image
        mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Decode base64 to buffer
        const buffer = Buffer.from(input.fileData, "base64");

        // Upload to S3
        const uploadPath = `whatsapp-screenshots/${Date.now()}-${input.fileName}`;
        const { url, key } = await storagePut(uploadPath, buffer, input.mimeType);

        // Analyze screenshot with LLM vision
        const systemPrompt = `Você é um especialista em análise de conversas comerciais imobiliárias.
        Analise a captura de tela do WhatsApp fornecida e forneça insights sobre:
        1. Qualidade da comunicação
        2. Pontos fortes da conversa
        3. Pontos fracos ou oportunidades perdidas
        4. Sugestões de melhoria específicas
        5. Próximos passos recomendados`;

        const userPrompt = `Analise esta captura de tela de conversa do WhatsApp com um cliente imobiliário.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: userPrompt,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: url,
                    detail: "high",
                  },
                },
              ],
            },
          ],
        });

        const analysis = response.choices[0]?.message.content;
        const analysisText = typeof analysis === "string" ? analysis : "Análise não disponível";

        return {
          screenshotUrl: url,
          screenshotKey: key,
          analysis: analysisText,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[Upload Router] Error analyzing WhatsApp screenshot:", error);
        throw error;
      }
    }),

  /**
   * Upload multiple images for batch analysis
   */
  analyzeBatchImages: publicProcedure
    .input(
      z.object({
        images: z.array(
          z.object({
            fileName: z.string(),
            fileData: z.string(),
            mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
            type: z.enum(["property", "whatsapp"]),
            context: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = await Promise.all(
          input.images.map(async (image) => {
            const buffer = Buffer.from(image.fileData, "base64");
            const uploadPath =
              image.type === "property"
                ? `property-images/${Date.now()}-${image.fileName}`
                : `whatsapp-screenshots/${Date.now()}-${image.fileName}`;

            const { url, key } = await storagePut(uploadPath, buffer, image.mimeType);

            return {
              fileName: image.fileName,
              type: image.type,
              url,
              key,
              uploadedAt: new Date(),
            };
          })
        );

        return {
          uploadedImages: results,
          totalUploaded: results.length,
          timestamp: new Date(),
        };
      } catch (error) {
        console.error("[Upload Router] Error uploading batch images:", error);
        throw error;
      }
    }),
});

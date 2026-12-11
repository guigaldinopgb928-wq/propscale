import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { generatePropertyOffer, type PropertyData } from "../services/offerGeneration";
import { TRPCError } from "@trpc/server";

export const offersRouter = router({
  /**
   * Generate a professional offer for a property
   * Includes: description, strategy, differentials, price recommendation, and CTA
   */
  generateOffer: publicProcedure
    .input(
      z.object({
        type: z.enum(["residential", "commercial", "land", "mixed"]),
        price: z.number().positive("Preço deve ser maior que 0"),
        location: z.string().min(5, "Localização é obrigatória"),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        area: z.number().optional(),
        description: z.string().optional(),
        features: z.array(z.string()).default([]),
        imageUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const propertyData: PropertyData = {
          type: input.type,
          price: input.price,
          location: input.location,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          area: input.area,
          description: input.description,
          features: input.features,
          imageUrl: input.imageUrl,
        };

        const offer = await generatePropertyOffer(propertyData);

        return {
          success: true,
          offer,
          generatedAt: new Date(),
        };
      } catch (error) {
        console.error("Error in generateOffer:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to generate offer",
        });
      }
    }),

  /**
   * Generate offer and automatically proceed to next staircase step
   * This connects the property scanning flow with the staircase logic
   */
  generateOfferAndProceedStaircase: publicProcedure
    .input(
      z.object({
        conversationId: z.number(),
        type: z.enum(["residential", "commercial", "land", "mixed"]),
        price: z.number().positive("Preço deve ser maior que 0"),
        location: z.string().min(5, "Localização é obrigatória"),
        bedrooms: z.number().optional(),
        bathrooms: z.number().optional(),
        area: z.number().optional(),
        description: z.string().optional(),
        features: z.array(z.string()).default([]),
        imageUrl: z.string().url().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const propertyData: PropertyData = {
          type: input.type,
          price: input.price,
          location: input.location,
          bedrooms: input.bedrooms,
          bathrooms: input.bathrooms,
          area: input.area,
          description: input.description,
          features: input.features,
          imageUrl: input.imageUrl,
        };

        const offer = await generatePropertyOffer(propertyData);

        // Return offer and next step information
        return {
          success: true,
          offer,
          generatedAt: new Date(),
          nextStep: {
            step: "viral_content",
            description: "Conteúdo Viral para Instagram",
            emoji: "🔥",
            progress: 40,
            message:
              "Perfeito! Agora vamos criar conteúdo viral para atrair compradores. Qual é o seu público-alvo?",
          },
        };
      } catch (error) {
        console.error("Error in generateOfferAndProceedStaircase:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to generate offer",
        });
      }
    }),
});

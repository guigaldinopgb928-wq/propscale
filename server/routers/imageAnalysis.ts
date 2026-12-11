import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  analyzePropertyImage,
  analyzeMultiplePropertyImages,
} from "../services/imageAnalysis";
import { TRPCError } from "@trpc/server";

export const imageAnalysisRouter = router({
  /**
   * Analyze a single property image and extract details
   */
  analyzeImage: publicProcedure
    .input(
      z.object({
        imageUrl: z.string().url("URL da imagem inválida"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const analysis = await analyzePropertyImage(input.imageUrl);

        return {
          success: true,
          analysis,
          message: `Análise concluída com ${analysis.confidence}% de confiança`,
        };
      } catch (error) {
        console.error("Error in analyzeImage:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to analyze image",
        });
      }
    }),

  /**
   * Analyze multiple property images and extract consolidated details
   */
  analyzeMultipleImages: publicProcedure
    .input(
      z.object({
        imageUrls: z.array(z.string().url("URL da imagem inválida")).min(1, "Pelo menos uma imagem é necessária"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const analysis = await analyzeMultiplePropertyImages(input.imageUrls);

        return {
          success: true,
          analysis,
          imagesAnalyzed: input.imageUrls.length,
          message: `${input.imageUrls.length} imagem(ns) analisada(s) com ${analysis.confidence}% de confiança`,
        };
      } catch (error) {
        console.error("Error in analyzeMultipleImages:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to analyze images",
        });
      }
    }),

  /**
   * Analyze image and return form-ready data
   * Specifically designed to pre-fill the PropertyMetadataForm
   */
  analyzeImageForForm: publicProcedure
    .input(
      z.object({
        imageUrl: z.string().url("URL da imagem inválida"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const analysis = await analyzePropertyImage(input.imageUrl);

        // Transform analysis into form-ready data
        const formData = {
          type: analysis.type || "residential",
          price: analysis.estimatedPrice || 0,
          location: analysis.location || "",
          bedrooms: analysis.bedrooms || 3,
          bathrooms: analysis.bathrooms || 2,
          area: analysis.area || 0,
          description: analysis.description || "",
          features: analysis.features || [],
          analysisConfidence: analysis.confidence,
          analysisNotes: analysis.analysisNotes,
        };

        return {
          success: true,
          formData,
          analysis,
          confidence: analysis.confidence,
          message: `Formulário pré-preenchido com ${analysis.confidence}% de confiança`,
        };
      } catch (error) {
        console.error("Error in analyzeImageForForm:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to analyze image",
        });
      }
    }),
});

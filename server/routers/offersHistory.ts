import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  createGeneratedOffer,
  getGeneratedOfferById,
  getUserGeneratedOffers,
  updateGeneratedOffer,
  deleteGeneratedOffer,
  archiveGeneratedOffer,
  incrementOfferViewCount,
  getUserGeneratedOffersCount,
  createOfferComparison,
  getUserOfferComparisons,
  updateOfferComparison,
} from "../db";

export const offersHistoryRouter = router({
  /**
   * Create a new generated offer
   */
  createOffer: protectedProcedure
    .input(
      z.object({
        propertyType: z.enum(["residential", "commercial", "land", "mixed"]),
        propertyPrice: z.number().positive(),
        propertyLocation: z.string().min(1),
        propertyBedrooms: z.number().int().nonnegative().optional(),
        propertyBathrooms: z.number().int().nonnegative().optional(),
        propertyArea: z.number().positive().optional(),
        propertyDescription: z.string().optional(),
        propertyFeatures: z.string().optional(), // JSON string
        title: z.string().min(1),
        professionalDescription: z.string().min(1),
        sellingStrategy: z.string().min(1),
        keyDifferentials: z.string().optional(), // JSON string
        recommendedPrice: z.number().positive(),
        priceJustification: z.string().min(1),
        callToAction: z.string().min(1),
        targetAudience: z.string().optional(),
        marketAnalysis: z.string().optional(),
        nextSteps: z.string().optional(), // JSON string
        imageUrl: z.string().url().optional(),
        analysisConfidence: z.number().min(0).max(100).optional(),
        analysisNotes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const offerId = await createGeneratedOffer({
        userId: ctx.user.id,
        ...input,
      });

      return { offerId, success: true };
    }),

  /**
   * Get a specific offer by ID
   */
  getOffer: protectedProcedure
    .input(z.object({ offerId: z.number() }))
    .query(async ({ ctx, input }) => {
      const offer = await getGeneratedOfferById(input.offerId, ctx.user.id);

      if (!offer) {
        throw new Error("Offer not found");
      }

      // Increment view count
      await incrementOfferViewCount(input.offerId);

      return offer;
    }),

  /**
   * Get all offers for the current user
   */
  getOffers: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const offers = await getUserGeneratedOffers(
        ctx.user.id,
        input.limit,
        input.offset
      );

      const total = await getUserGeneratedOffersCount(ctx.user.id);

      return {
        offers,
        total,
        limit: input.limit,
        offset: input.offset,
        hasMore: input.offset + input.limit < total,
      };
    }),

  /**
   * Update an offer
   */
  updateOffer: protectedProcedure
    .input(
      z.object({
        offerId: z.number(),
        data: z.object({
          title: z.string().optional(),
          professionalDescription: z.string().optional(),
          sellingStrategy: z.string().optional(),
          keyDifferentials: z.string().optional(),
          recommendedPrice: z.number().optional(),
          priceJustification: z.string().optional(),
          callToAction: z.string().optional(),
          targetAudience: z.string().optional(),
          marketAnalysis: z.string().optional(),
          nextSteps: z.string().optional(),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const success = await updateGeneratedOffer(
        input.offerId,
        ctx.user.id,
        input.data
      );

      if (!success) {
        throw new Error("Failed to update offer");
      }

      return { success: true };
    }),

  /**
   * Delete an offer (soft delete)
   */
  deleteOffer: protectedProcedure
    .input(z.object({ offerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await deleteGeneratedOffer(input.offerId, ctx.user.id);

      if (!success) {
        throw new Error("Failed to delete offer");
      }

      return { success: true };
    }),

  /**
   * Archive an offer
   */
  archiveOffer: protectedProcedure
    .input(z.object({ offerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await archiveGeneratedOffer(input.offerId, ctx.user.id);

      if (!success) {
        throw new Error("Failed to archive offer");
      }

      return { success: true };
    }),

  /**
   * Create a comparison between two offers
   */
  createComparison: protectedProcedure
    .input(
      z.object({
        offerId1: z.number(),
        offerId2: z.number(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify both offers belong to the user
      const offer1 = await getGeneratedOfferById(input.offerId1, ctx.user.id);
      const offer2 = await getGeneratedOfferById(input.offerId2, ctx.user.id);

      if (!offer1 || !offer2) {
        throw new Error("One or both offers not found");
      }

      const comparisonId = await createOfferComparison({
        userId: ctx.user.id,
        offerId1: input.offerId1,
        offerId2: input.offerId2,
        notes: input.notes,
      });

      return { comparisonId, success: true };
    }),

  /**
   * Get all comparisons for the current user
   */
  getComparisons: protectedProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const comparisons = await getUserOfferComparisons(
        ctx.user.id,
        input.limit,
        input.offset
      );

      return {
        comparisons,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  /**
   * Update a comparison
   */
  updateComparison: protectedProcedure
    .input(
      z.object({
        comparisonId: z.number(),
        notes: z.string().optional(),
        selectedOfferId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const success = await updateOfferComparison(
        input.comparisonId,
        ctx.user.id,
        {
          notes: input.notes,
          selectedOfferId: input.selectedOfferId,
        }
      );

      if (!success) {
        throw new Error("Failed to update comparison");
      }

      return { success: true };
    }),

  /**
   * Get detailed comparison with both offers
   */
  getComparisonDetails: protectedProcedure
    .input(z.object({ comparisonId: z.number() }))
    .query(async ({ ctx, input }) => {
      const comparisons = await getUserOfferComparisons(ctx.user.id, 1, 0);
      const comparison = comparisons.find((c) => c.id === input.comparisonId);

      if (!comparison) {
        throw new Error("Comparison not found");
      }

      const offer1 = await getGeneratedOfferById(
        comparison.offerId1,
        ctx.user.id
      );
      const offer2 = await getGeneratedOfferById(
        comparison.offerId2,
        ctx.user.id
      );

      if (!offer1 || !offer2) {
        throw new Error("One or both offers not found");
      }

      return {
        comparison,
        offer1,
        offer2,
      };
    }),

  /**
   * Get statistics about user's offers
   */
  getStatistics: protectedProcedure.query(async ({ ctx }) => {
    const total = await getUserGeneratedOffersCount(ctx.user.id);
    const offers = await getUserGeneratedOffers(ctx.user.id, 100, 0);

    const totalViews = offers.reduce((sum, offer) => sum + offer.viewCount, 0);
    const avgPrice = offers.length > 0
      ? offers.reduce((sum, offer) => sum + offer.recommendedPrice, 0) /
        offers.length
      : 0;

    const propertyTypes = offers.reduce(
      (acc, offer) => {
        acc[offer.propertyType] = (acc[offer.propertyType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      totalOffers: total,
      totalViews,
      averagePrice: Math.round(avgPrice),
      propertyTypeDistribution: propertyTypes,
      recentOffers: offers.slice(0, 5),
    };
  }),
});

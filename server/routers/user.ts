import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { users, conversations, messageFeedback } from "../../drizzle/schema";
import { eq, and, count } from "drizzle-orm";

export const userRouter = router({
  // Get user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const user = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
    return user[0] || null;
  }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const updateData: Record<string, unknown> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.phone !== undefined) updateData.phone = input.phone;

      if (Object.keys(updateData).length === 0) {
        return { success: false, message: "No fields to update" };
      }

      await db.update(users).set(updateData).where(eq(users.id, ctx.user.id));

      return { success: true, message: "Profile updated successfully" };
    }),

  // Get user statistics
  getUserStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      // Count total conversations
      const conversationsResult = await db
        .select({ count: count() })
        .from(conversations)
        .where(eq(conversations.userId, ctx.user.id));

      const totalConversations = conversationsResult[0]?.count || 0;

      // Count total feedback
      const feedbackResult = await db
        .select({ count: count() })
        .from(messageFeedback)
        .where(eq(messageFeedback.userId, ctx.user.id));

      const totalFeedback = feedbackResult[0]?.count || 0;

      // Count positive feedback
      const positiveFeedbackResult = await db
        .select({ count: count() })
        .from(messageFeedback)
        .where(and(eq(messageFeedback.userId, ctx.user.id), eq(messageFeedback.rating, "positive")));

      const positiveFeedback = positiveFeedbackResult[0]?.count || 0;

      return {
        totalConversations,
        totalFeedback,
        positiveFeedback,
        satisfactionRate: totalFeedback > 0 ? Math.round((positiveFeedback / totalFeedback) * 100) : 0,
      };
    } catch (error) {
      console.error("[User Stats] Error fetching stats:", error);
      return {
        totalConversations: 0,
        totalFeedback: 0,
        positiveFeedback: 0,
        satisfactionRate: 0,
      };
    }
  }),

  // Get user activity history
  getActivityHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const activities = await db
          .select()
          .from(conversations)
          .where(eq(conversations.userId, ctx.user.id))
          .orderBy((t) => t.createdAt)
          .limit(input.limit)
          .offset(input.offset);

        return activities;
      } catch (error) {
        console.error("[Activity History] Error fetching history:", error);
        return [];
      }
    }),
});

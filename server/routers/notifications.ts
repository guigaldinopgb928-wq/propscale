import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { notifications } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const notificationsRouter = router({
  getNotifications: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }).optional())
    .query(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) return [];
        
        const userNotifications = await db
          .select()
          .from(notifications)
          .where(eq(notifications.userId, ctx.user.id))
          .orderBy(desc(notifications.createdAt))
          .limit(input?.limit || 10);
        return userNotifications;
      } catch (error) {
        console.error("Error fetching notifications:", error);
        return [];
      }
    }),

  markAsRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db
          .update(notifications)
          .set({ isRead: 1 })
          .where(eq(notifications.id, input.notificationId));
        return { success: true };
      } catch (error) {
        console.error("Error marking notification as read:", error);
        throw error;
      }
    }),

  deleteNotification: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db
          .delete(notifications)
          .where(eq(notifications.id, input.notificationId));
        return { success: true };
      } catch (error) {
        console.error("Error deleting notification:", error);
        throw error;
      }
    }),

  clearAllNotifications: protectedProcedure
    .mutation(async ({ ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db
          .delete(notifications)
          .where(eq(notifications.userId, ctx.user.id));
        return { success: true };
      } catch (error) {
        console.error("Error clearing notifications:", error);
        throw error;
      }
    }),

  createNotification: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        message: z.string(),
        type: z.enum(["info", "success", "warning", "error"]).default("info"),
        actionUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db.insert(notifications).values({
          userId: ctx.user.id,
          title: input.title,
          message: input.message,
          type: input.type,
          actionUrl: input.actionUrl || null,
          isRead: 0,
        });
        return { success: true };
      } catch (error) {
        console.error("Error creating notification:", error);
        throw error;
      }
    }),
});

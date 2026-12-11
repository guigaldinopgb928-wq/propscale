import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { eq, and } from "drizzle-orm";
import { tasks } from "../../drizzle/schema";

export const tasksRouter = router({
  /**
   * Get all tasks for the current user
   */
  list: protectedProcedure
    .input(
      z.object({
        status: z.enum(["todo", "in-progress", "done"]).optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      try {
        const database = await getDb();
        if (!database) {
          return [];
        }

        let query = database
          .select()
          .from(tasks)
          .where(eq(tasks.userId, ctx.user.id));

        if (input?.status) {
          query = database
            .select()
            .from(tasks)
            .where(
              and(
                eq(tasks.userId, ctx.user.id),
                eq(tasks.status, input.status)
              )
            );
        }

        const result = await query;
        return result;
      } catch (error) {
        console.error("[Tasks Router] Error listing tasks:", error);
        throw error;
      }
    }),

  /**
   * Create a new task
   */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        taskType: z.string().optional(),
        dueDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error("Database not available");
        }

        const result = await database.insert(tasks).values({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          priority: input.priority,
          taskType: input.taskType,
          dueDate: input.dueDate,
          status: "todo",
        });

        // Fetch and return the created task
        const created = await database
          .select()
          .from(tasks)
          .where(eq(tasks.id, result[0].insertId as number))
          .limit(1);

        return created[0] || null;
      } catch (error) {
        console.error("[Tasks Router] Error creating task:", error);
        throw error;
      }
    }),

  /**
   * Update a task
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        status: z.enum(["todo", "in-progress", "done"]).optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
        taskType: z.string().optional(),
        dueDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error("Database not available");
        }

        const { id, ...updateData } = input;

        // Verify task belongs to user
        const existing = await database
          .select()
          .from(tasks)
          .where(
            and(
              eq(tasks.id, id),
              eq(tasks.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!existing.length) {
          throw new Error("Task not found or unauthorized");
        }

        await database
          .update(tasks)
          .set({
            ...updateData,
            updatedAt: new Date(),
          })
          .where(eq(tasks.id, id));

        const updated = await database
          .select()
          .from(tasks)
          .where(eq(tasks.id, id))
          .limit(1);

        return updated[0] || null;
      } catch (error) {
        console.error("[Tasks Router] Error updating task:", error);
        throw error;
      }
    }),

  /**
   * Delete a task
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error("Database not available");
        }

        // Verify task belongs to user
        const existing = await database
          .select()
          .from(tasks)
          .where(
            and(
              eq(tasks.id, input.id),
              eq(tasks.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!existing.length) {
          throw new Error("Task not found or unauthorized");
        }

        await database
          .delete(tasks)
          .where(eq(tasks.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Tasks Router] Error deleting task:", error);
        throw error;
      }
    }),

  /**
   * Move task to different status
   */
  moveTask: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["todo", "in-progress", "done"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const database = await getDb();
        if (!database) {
          throw new Error("Database not available");
        }

        // Verify task belongs to user
        const existing = await database
          .select()
          .from(tasks)
          .where(
            and(
              eq(tasks.id, input.id),
              eq(tasks.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!existing.length) {
          throw new Error("Task not found or unauthorized");
        }

        await database
          .update(tasks)
          .set({
            status: input.status,
            updatedAt: new Date(),
          })
          .where(eq(tasks.id, input.id));

        const updated = await database
          .select()
          .from(tasks)
          .where(eq(tasks.id, input.id))
          .limit(1);

        return updated[0] || null;
      } catch (error) {
        console.error("[Tasks Router] Error moving task:", error);
        throw error;
      }
    }),
});

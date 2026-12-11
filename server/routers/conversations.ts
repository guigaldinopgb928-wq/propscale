import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createConversation,
  getUserConversations,
  getConversationById,
  updateConversation,
  deleteConversation,
  searchConversations,
  getRecentConversationContext,
  archiveConversation,
} from "../db";

export const conversationsRouter = router({
  // List all conversations for current user
  list: protectedProcedure.query(async ({ ctx }) => {
    return await getUserConversations(ctx.user.id);
  }),

  // Get a specific conversation
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const conversation = await getConversationById(input.id, ctx.user.id);
      if (!conversation) {
        throw new Error("Conversation not found");
      }
      return conversation;
    }),

  // Create a new conversation
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        flowType: z.string().min(1).max(64),
        messages: z.string(),
        summary: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const conversation = await createConversation(ctx.user.id, {
        title: input.title,
        flowType: input.flowType,
        messages: input.messages,
        summary: input.summary,
        status: "active",
      });

      if (!conversation) {
        throw new Error("Failed to create conversation");
      }

      return conversation;
    }),

  // Update a conversation
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        messages: z.string().optional(),
        summary: z.string().optional(),
        status: z.enum(["active", "archived", "deleted"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const conversation = await updateConversation(id, ctx.user.id, data);

      if (!conversation) {
        throw new Error("Failed to update conversation");
      }

      return conversation;
    }),

  // Delete a conversation (soft delete)
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await deleteConversation(input.id, ctx.user.id);

      if (!success) {
        throw new Error("Failed to delete conversation");
      }

      return { success: true };
    }),

  // Search conversations
  search: protectedProcedure
    .input(z.object({ query: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      return await searchConversations(ctx.user.id, input.query);
    }),

  // Get recent conversation context for AI to reuse data
  getContext: protectedProcedure
    .input(z.object({ flowType: z.string(), limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      return await getRecentConversationContext(ctx.user.id, input.flowType, input.limit || 3);
    }),

  // Archive a conversation
  archive: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const success = await archiveConversation(input.id, ctx.user.id);
      if (!success) {
        throw new Error("Failed to archive conversation");
      }
      return { success: true };
    }),
});

import { z } from "zod";
import { protectedProcedure, router } from "../\_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  getAllUsers,
  getUsersCount,
  searchUsersAdmin,
  getUserStats,
  getAllConversationsAdmin,
  getConversationsCountAdmin,
  searchConversationsAdmin,
  getConversationStats,
  promoteUserToAdmin,
  demoteAdminToUser,
  deleteUserAdmin,
  archiveConversationAdmin,
  deleteConversationAdmin,
  getAuditLogs,
  searchAuditLogs,
  getAuditLogStats,
} from "../db";
import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { logAuditAction, extractClientInfo } from "../audit";

/**
 * Admin-only procedure that checks if user is admin
 */
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Você não tem permissão para acessar este recurso",
    });
  }
  return next({ ctx });
});

export const adminRouter = router({
  /**
   * User Management Procedures
   */
  getAllUsers: adminProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const users = await getAllUsers(input.limit, input.offset);
        const total = await getUsersCount();
        return { users, total };
      } catch (error) {
        console.error("[Admin] Failed to get users:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar usuários",
        });
      }
    }),

  getUserStats: adminProcedure.query(async () => {
    try {
      const stats = await getUserStats();
      return stats;
    } catch (error) {
      console.error("[Admin] Failed to get user stats:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Falha ao buscar estatísticas de usuários",
      });
    }
  }),

  searchUsers: adminProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const users = await searchUsersAdmin(input.query, input.limit, input.offset);
        return users;
      } catch (error) {
        console.error("[Admin] Failed to search users:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar usuários",
        });
      }
    }),

  promoteToAdmin: adminProcedure
    .input(z.object({ userId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      try {
        await promoteUserToAdmin(input.userId);
        return { success: true, message: "Usuário promovido a admin" };
      } catch (error) {
        console.error("[Admin] Failed to promote user:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao promover usuário",
        });
      }
    }),

  demoteFromAdmin: adminProcedure
    .input(z.object({ userId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      try {
        await demoteAdminToUser(input.userId);
        return { success: true, message: "Usuário rebaixado para usuário comum" };
      } catch (error) {
        console.error("[Admin] Failed to demote admin:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao rebaixar admin",
        });
      }
    }),

  deleteUser: adminProcedure
    .input(z.object({ userId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      try {
        await deleteUserAdmin(input.userId);
        return { success: true, message: "Usuário deletado" };
      } catch (error) {
        console.error("[Admin] Failed to delete user:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao deletar usuário",
        });
      }
    }),

  /**
   * Conversation Management Procedures
   */
  getAllConversations: adminProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const conversations = await getAllConversationsAdmin(input.limit, input.offset);
        const total = await getConversationsCountAdmin();
        return { conversations, total };
      } catch (error) {
        console.error("[Admin] Failed to get conversations:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar conversas",
        });
      }
    }),

  getConversationStats: adminProcedure.query(async () => {
    try {
      const stats = await getConversationStats();
      return stats;
    } catch (error) {
      console.error("[Admin] Failed to get conversation stats:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Falha ao buscar estatísticas de conversas",
      });
    }
  }),

  searchConversations: adminProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().default(50),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const conversations = await searchConversationsAdmin(
          input.query,
          input.limit,
          input.offset
        );
        return conversations;
      } catch (error) {
        console.error("[Admin] Failed to search conversations:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar conversas",
        });
      }
    }),

  archiveConversation: adminProcedure
    .input(z.object({ conversationId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      try {
        await archiveConversationAdmin(input.conversationId);
        return { success: true, message: "Conversa arquivada" };
      } catch (error) {
        console.error("[Admin] Failed to archive conversation:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao arquivar conversa",
        });
      }
    }),

  deleteConversation: adminProcedure
    .input(z.object({ conversationId: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      try {
        await deleteConversationAdmin(input.conversationId);
        return { success: true, message: "Conversa deletada" };
      } catch (error) {
        console.error("[Admin] Failed to delete conversation:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao deletar conversa",
        });
      }
    }),

  /**
   * Audit Logging Procedures
   */
  getAuditLogs: adminProcedure
    .input(
      z.object({
        limit: z.number().int().positive().default(100),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const logs = await getAuditLogs(input.limit, input.offset);
        const total = await getAuditLogStats();
        return { logs, total: total.totalLogs };
      } catch (error) {
        console.error("[Admin] Failed to get audit logs:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar logs de auditoria",
        });
      }
    }),

  searchAuditLogs: adminProcedure
    .input(
      z.object({
        query: z.string().min(1),
        limit: z.number().int().positive().default(100),
        offset: z.number().int().nonnegative().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const logs = await searchAuditLogs(input.query, input.limit, input.offset);
        return { logs };
      } catch (error) {
        console.error("[Admin] Failed to search audit logs:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Falha ao buscar logs de auditoria",
        });
      }
    }),

  getAuditStats: adminProcedure.query(async () => {
    try {
      const stats = await getAuditLogStats();
      return stats;
    } catch (error) {
      console.error("[Admin] Failed to get audit stats:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Falha ao buscar estatísticas de auditoria",
      });
    }
  }),

  exportAuditLogsCSV: adminProcedure
    .input(z.object({ startDate: z.date().optional(), endDate: z.date().optional() }))
    .mutation(async ({ input }) => {
      try {
        const { exportAuditLogsToCSV } = await import("../export");
        const logs = await getAuditLogs(10000, 0);
        const csv = await exportAuditLogsToCSV(logs);
        return { csv, filename: `audit-logs-${new Date().toISOString().slice(0, 10)}.csv` };
      } catch (error) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Falha ao exportar CSV" });
      }
    }),

  exportAuditLogsHTML: adminProcedure
    .input(z.object({ startDate: z.date().optional(), endDate: z.date().optional() }))
    .mutation(async ({ input }) => {
      try {
        const { exportAuditLogsToHTML } = await import("../export");
        const logs = await getAuditLogs(10000, 0);
        const html = exportAuditLogsToHTML(logs);
        return { html, filename: `audit-logs-${new Date().toISOString().slice(0, 10)}.html` };
      } catch (error) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Falha ao exportar HTML" });
      }
    }),
});

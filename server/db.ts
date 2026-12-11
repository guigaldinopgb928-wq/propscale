import { eq, and, desc, or, like, count, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, conversations, InsertConversation, Conversation, passwordResetTokens, auditLogs, InsertAuditLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "passwordHash", "userType"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);
    
    // Handle phone field (can be null)
    if (user.phone !== undefined) {
      values.phone = user.phone ?? null;
      updateSet.phone = user.phone ?? null;
    }

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    } else {
      // Default role for new users
      values.role = 'user';
      updateSet.role = 'user';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Conversation queries
export async function createConversation(userId: number, data: Omit<InsertConversation, 'userId'>): Promise<Conversation | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create conversation: database not available");
    return null;
  }

  try {
    const result = await db.insert(conversations).values({
      ...data,
      userId,
    });
    
    // Fetch and return the created conversation
    const created = await db.select().from(conversations).where(
      and(
        eq(conversations.userId, userId),
        eq(conversations.id, result[0].insertId as number)
      )
    ).limit(1);
    
    return created.length > 0 ? created[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create conversation:", error);
    throw error;
  }
}

export async function getUserConversations(userId: number): Promise<Conversation[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversations: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(conversations)
      .where(and(
        eq(conversations.userId, userId),
        eq(conversations.status, "active")
      ))
      .orderBy(desc(conversations.lastAccessedAt))
      .limit(100);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get conversations:", error);
    throw error;
  }
}

export async function getConversationById(conversationId: number, userId: number): Promise<Conversation | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversation: database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(conversations)
      .where(and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      ))
      .limit(1);
    
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get conversation:", error);
    throw error;
  }
}

export async function updateConversation(conversationId: number, userId: number, data: Partial<Omit<Conversation, 'id' | 'userId' | 'createdAt'>>): Promise<Conversation | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update conversation: database not available");
    return null;
  }

  try {
    await db
      .update(conversations)
      .set({
        ...data,
        updatedAt: new Date(),
        lastAccessedAt: new Date(),
      })
      .where(and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      ));
    
    return getConversationById(conversationId, userId);
  } catch (error) {
    console.error("[Database] Failed to update conversation:", error);
    throw error;
  }
}

export async function deleteConversation(conversationId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete conversation: database not available");
    return false;
  }

  try {
    await db
      .update(conversations)
      .set({ status: "deleted" })
      .where(and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete conversation:", error);
    throw error;
  }
}

export async function searchConversations(userId: number, query: string): Promise<Conversation[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot search conversations: database not available");
    return [];
  }

  try {
    // Simple search by title - can be extended with full-text search
    const result = await db
      .select()
      .from(conversations)
      .where(and(
        eq(conversations.userId, userId),
        eq(conversations.status, "active")
      ))
      .orderBy(desc(conversations.lastAccessedAt));
    
    // Filter by title containing query
    return result.filter(conv => 
      conv.title.toLowerCase().includes(query.toLowerCase())
    );
  } catch (error) {
    console.error("[Database] Failed to search conversations:", error);
    throw error;
  }
}


// Get user by email
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user by email: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get user by email:", error);
    return undefined;
  }
}


// Get user by ID
export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user by ID: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get user by ID:", error);
    return undefined;
  }
}

// Create password reset token
export async function createPasswordResetToken(userId: number, token: string, expiry: Date): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create password reset token: database not available");
    return;
  }

  try {
    await db.insert(passwordResetTokens).values({
      userId,
      token,
      expiry,
    });
  } catch (error) {
    console.error("[Database] Failed to create password reset token:", error);
    throw error;
  }
}

// Get password reset token
export async function getPasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get password reset token: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get password reset token:", error);
    return undefined;
  }
}

// Delete password reset token
export async function deletePasswordResetToken(token: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete password reset token: database not available");
    return;
  }

  try {
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));
  } catch (error) {
    console.error("[Database] Failed to delete password reset token:", error);
    throw error;
  }
}

// Update user password
export async function updateUserPassword(userId: number, passwordHash: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update user password: database not available");
    return;
  }

  try {
    await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  } catch (error) {
    console.error("[Database] Failed to update user password:", error);
    throw error;
  }
}

// Update user profile
export async function updateUserProfile(userId: number, data: { name?: string; phone?: string | null; userType?: string }): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update user profile: database not available");
    return;
  }

  try {
    const updateSet: Record<string, unknown> = {};
    if (data.name !== undefined) updateSet.name = data.name;
    if (data.phone !== undefined) updateSet.phone = data.phone;
    if (data.userType !== undefined) updateSet.userType = data.userType;

    if (Object.keys(updateSet).length > 0) {
      await db.update(users).set(updateSet).where(eq(users.id, userId));
    }
  } catch (error) {
    console.error("[Database] Failed to update user profile:", error);
    throw error;
  }
}

/**
 * Admin Dashboard Functions
 */

export async function getAllUsers(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
        userType: users.userType,
        createdAt: users.createdAt,
        lastSignedIn: users.lastSignedIn,
        onboardingCompleted: users.onboardingCompleted,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
    
    return allUsers;
  } catch (error) {
    console.error("[DB] Failed to get all users", error);
    throw error;
  }
}

export async function getUsersCount() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const result = await db
      .select({ count: count() })
      .from(users);
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[DB] Failed to count users", error);
    throw error;
  }
}

export async function searchUsersAdmin(query: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
        userType: users.userType,
        createdAt: users.createdAt,
        lastSignedIn: users.lastSignedIn,
      })
      .from(users)
      .where(
        or(
          like(users.name, `%${query}%`),
          like(users.email, `%${query}%`),
          like(users.phone, `%${query}%`)
        )
      )
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
    
    return results;
  } catch (error) {
    console.error("[DB] Failed to search users", error);
    throw error;
  }
}

export async function getUserStats() {
  const db = await getDb();
  if (!db) return { totalUsers: 0, adminCount: 0, completedOnboarding: 0 };

  try {
    const totalUsers = await db
      .select({ count: count() })
      .from(users);
    
    const adminCount = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    
    const completedOnboarding = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.onboardingCompleted, 1));
    
    return {
      totalUsers: totalUsers[0]?.count || 0,
      adminCount: adminCount[0]?.count || 0,
      completedOnboarding: completedOnboarding[0]?.count || 0,
    };
  } catch (error) {
    console.error("[DB] Failed to get user stats", error);
    throw error;
  }
}

export async function getAllConversationsAdmin(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const allConversations = await db
      .select({
        id: conversations.id,
        userId: conversations.userId,
        title: conversations.title,
        flowType: conversations.flowType,
        status: conversations.status,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
        lastAccessedAt: conversations.lastAccessedAt,
        userName: users.name,
        userEmail: users.email,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.userId, users.id))
      .orderBy(desc(conversations.updatedAt))
      .limit(limit)
      .offset(offset);
    
    return allConversations;
  } catch (error) {
    console.error("[DB] Failed to get all conversations", error);
    throw error;
  }
}

export async function getConversationsCountAdmin() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const result = await db
      .select({ count: count() })
      .from(conversations);
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[DB] Failed to count conversations", error);
    throw error;
  }
}

export async function searchConversationsAdmin(query: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select({
        id: conversations.id,
        userId: conversations.userId,
        title: conversations.title,
        flowType: conversations.flowType,
        status: conversations.status,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
        userName: users.name,
        userEmail: users.email,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.userId, users.id))
      .where(
        or(
          like(conversations.title, `%${query}%`),
          like(users.name, `%${query}%`),
          like(users.email, `%${query}%`)
        )
      )
      .orderBy(desc(conversations.updatedAt))
      .limit(limit)
      .offset(offset);
    
    return results;
  } catch (error) {
    console.error("[DB] Failed to search conversations", error);
    throw error;
  }
}

export async function getConversationStats() {
  const db = await getDb();
  if (!db) return { totalConversations: 0, activeConversations: 0, archivedConversations: 0 };

  try {
    const totalConversations = await db
      .select({ count: count() })
      .from(conversations);
    
    const activeConversations = await db
      .select({ count: count() })
      .from(conversations)
      .where(eq(conversations.status, 'active'));
    
    const archivedConversations = await db
      .select({ count: count() })
      .from(conversations)
      .where(eq(conversations.status, 'archived'));
    
    return {
      totalConversations: totalConversations[0]?.count || 0,
      activeConversations: activeConversations[0]?.count || 0,
      archivedConversations: archivedConversations[0]?.count || 0,
    };
  } catch (error) {
    console.error("[DB] Failed to get conversation stats", error);
    throw error;
  }
}

export async function promoteUserToAdmin(userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(users)
      .set({ role: 'admin', isAdmin: 1 })
      .where(eq(users.id, userId));
    return true;
  } catch (error) {
    console.error("[DB] Failed to promote user to admin", error);
    throw error;
  }
}

export async function demoteAdminToUser(userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(users)
      .set({ role: 'user', isAdmin: 0 })
      .where(eq(users.id, userId));
    return true;
  } catch (error) {
    console.error("[DB] Failed to demote admin", error);
    throw error;
  }
}

export async function deleteUserAdmin(userId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(users).where(eq(users.id, userId));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete user", error);
    throw error;
  }
}

export async function archiveConversationAdmin(conversationId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db
      .update(conversations)
      .set({ status: 'archived' })
      .where(eq(conversations.id, conversationId));
    return true;
  } catch (error) {
    console.error("[DB] Failed to archive conversation", error);
    throw error;
  }
}

export async function deleteConversationAdmin(conversationId: number) {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(conversations).where(eq(conversations.id, conversationId));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete conversation", error);
    throw error;
  }
}


/**
 * Audit Logging Functions
 */

export async function createAuditLog(log: InsertAuditLog): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.insert(auditLogs).values(log);
    return result[0]?.insertId ? Number(result[0].insertId) : null;
  } catch (error) {
    console.error("[DB] Failed to create audit log", error);
    throw error;
  }
}

export async function getAuditLogs(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const logs = await db
      .select({
        id: auditLogs.id,
        adminId: auditLogs.adminId,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        targetName: auditLogs.targetName,
        details: auditLogs.details,
        ipAddress: auditLogs.ipAddress,
        status: auditLogs.status,
        errorMessage: auditLogs.errorMessage,
        createdAt: auditLogs.createdAt,
        adminName: users.name,
        adminEmail: users.email,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.adminId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
    
    return logs;
  } catch (error) {
    console.error("[DB] Failed to get audit logs", error);
    throw error;
  }
}

export async function searchAuditLogs(query: string, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const logs = await db
      .select({
        id: auditLogs.id,
        adminId: auditLogs.adminId,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        targetName: auditLogs.targetName,
        details: auditLogs.details,
        ipAddress: auditLogs.ipAddress,
        status: auditLogs.status,
        createdAt: auditLogs.createdAt,
        adminName: users.name,
        adminEmail: users.email,
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.adminId, users.id))
      .where(
        or(
          like(auditLogs.action, `%${query}%`),
          like(auditLogs.targetName, `%${query}%`),
          like(users.name, `%${query}%`),
          like(users.email, `%${query}%`)
        )
      )
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
    
    return logs;
  } catch (error) {
    console.error("[DB] Failed to search audit logs", error);
    throw error;
  }
}

export async function getAuditLogsByAdmin(adminId: number, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  try {
    const logs = await db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        targetName: auditLogs.targetName,
        status: auditLogs.status,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(eq(auditLogs.adminId, adminId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
    
    return logs;
  } catch (error) {
    console.error("[DB] Failed to get audit logs by admin", error);
    throw error;
  }
}

export async function getAuditLogsCount() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const result = await db
      .select({ count: count() })
      .from(auditLogs);
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[DB] Failed to count audit logs", error);
    throw error;
  }
}

export async function getAuditLogStats() {
  const db = await getDb();
  if (!db) return { totalLogs: 0, successfulActions: 0, failedActions: 0 };

  try {
    const totalLogs = await db
      .select({ count: count() })
      .from(auditLogs);
    
    const successfulActions = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(eq(auditLogs.status, 'success'));
    
    const failedActions = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(eq(auditLogs.status, 'failed'));
    
    return {
      totalLogs: totalLogs[0]?.count || 0,
      successfulActions: successfulActions[0]?.count || 0,
      failedActions: failedActions[0]?.count || 0,
    };
  } catch (error) {
    console.error("[DB] Failed to get audit log stats", error);
    throw error;
  }
}

/**
 * Usage Limit Functions
 */

export async function getUserUsageLimit(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const { usageLimits } = await import("../drizzle/schema");
    const result = await db.select().from(usageLimits).where(eq(usageLimits.userId, userId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get usage limit:", error);
    return null;
  }
}

export async function canUserUseAI(userId: number): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const db = await getDb();
  if (!db) return { allowed: false, remaining: 0, limit: 5 };
  
  try {
    const { usageLimits } = await import("../drizzle/schema");
    let limit = await db.select().from(usageLimits).where(eq(usageLimits.userId, userId)).limit(1);
    
    if (limit.length === 0) {
      // Create new usage limit if doesn't exist (free tier with 5 uses)
      const resetDate = new Date();
      resetDate.setMonth(resetDate.getMonth() + 1);
      
      await db.insert(usageLimits).values({
        userId,
        plan: "free",
        monthlyLimit: 5,
        usageCount: 0,
        resetDate,
      });
      
      return { allowed: true, remaining: 5, limit: 5 };
    }
    
    const userLimit = limit[0];
    const now = new Date();
    
    // Check if month has reset
    if (now > userLimit.resetDate) {
      const nextResetDate = new Date();
      nextResetDate.setMonth(nextResetDate.getMonth() + 1);
      
      await db.update(usageLimits).set({
        usageCount: 0,
        resetDate: nextResetDate,
      }).where(eq(usageLimits.userId, userId));
      
      return { allowed: true, remaining: userLimit.monthlyLimit, limit: userLimit.monthlyLimit };
    }
    
    const remaining = Math.max(0, userLimit.monthlyLimit - userLimit.usageCount);
    const allowed = remaining > 0;
    
    return { allowed, remaining, limit: userLimit.monthlyLimit };
  } catch (error) {
    console.error("[DB] Failed to check user AI usage:", error);
    return { allowed: false, remaining: 0, limit: 5 };
  }
}

export async function incrementUsageCount(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    const { usageLimits } = await import("../drizzle/schema");
    const limit = await db.select().from(usageLimits).where(eq(usageLimits.userId, userId)).limit(1);
    
    if (limit.length === 0) {
      // Create new usage limit if doesn't exist
      const resetDate = new Date();
      resetDate.setMonth(resetDate.getMonth() + 1);
      
      await db.insert(usageLimits).values({
        userId,
        plan: "free",
        monthlyLimit: 5,
        usageCount: 1,
        resetDate,
        lastUsedAt: new Date(),
      });
      
      return true;
    }
    
    const userLimit = limit[0];
    const now = new Date();
    
    // Check if month has reset
    if (now > userLimit.resetDate) {
      const nextResetDate = new Date();
      nextResetDate.setMonth(nextResetDate.getMonth() + 1);
      
      await db.update(usageLimits).set({
        usageCount: 1,
        resetDate: nextResetDate,
        lastUsedAt: now,
      }).where(eq(usageLimits.userId, userId));
    } else {
      // Increment counter
      await db.update(usageLimits).set({
        usageCount: userLimit.usageCount + 1,
        lastUsedAt: now,
      }).where(eq(usageLimits.userId, userId));
    }
    
    return true;
  } catch (error) {
    console.error("[DB] Failed to increment usage count:", error);
    return false;
  }
}


// Get recent conversation context for AI to reuse data
export async function getRecentConversationContext(userId: number, flowType: string, limit = 3) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get conversation context: database not available");
    return [];
  }

  try {
    const result = await db
      .select()
      .from(conversations)
      .where(and(
        eq(conversations.userId, userId),
        eq(conversations.flowType, flowType)
      ))
      .orderBy(desc(conversations.createdAt))
      .limit(limit);

    return result.map((conv) => ({
      id: conv.id,
      title: conv.title,
      messages: JSON.parse(conv.messages || '[]'),
      summary: conv.summary,
      createdAt: conv.createdAt,
    }));
  } catch (error) {
    console.error("[Database] Failed to get conversation context:", error);
    return [];
  }
}

// Archive conversation
export async function archiveConversation(conversationId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot archive conversation: database not available");
    return false;
  }

  try {
    await db
      .update(conversations)
      .set({ status: "archived", updatedAt: new Date() })
      .where(and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to archive conversation:", error);
    return false;
  }
}

// Complete onboarding
export async function completeOnboarding(userId: number, userType: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot complete onboarding: database not available");
    return;
  }

  try {
    await db.update(users).set({
      userType,
      onboardingCompleted: 1,
    }).where(eq(users.id, userId));
  } catch (error) {
    console.error("[Database] Failed to complete onboarding:", error);
    throw error;
  }
}


/**
 * Update user profile picture
 */
export async function updateUserProfilePicture(userId: number, profilePictureUrl: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    await db.update(users)
      .set({ profilePicture: profilePictureUrl, updatedAt: new Date() })
      .where(eq(users.id, userId));
  } catch (error) {
    console.error("[Database] Error updating profile picture:", error);
    throw error;
  }
}


/**
 * Generated Offers Functions
 */

export async function createGeneratedOffer(data: {
  userId: number;
  propertyType: "residential" | "commercial" | "land" | "mixed";
  propertyPrice: number;
  propertyLocation: string;
  propertyBedrooms?: number | null;
  propertyBathrooms?: number | null;
  propertyArea?: number | null;
  propertyDescription?: string | null;
  propertyFeatures?: string | null;
  title: string;
  professionalDescription: string;
  sellingStrategy: string;
  keyDifferentials?: string | null;
  recommendedPrice: number;
  priceJustification: string;
  callToAction: string;
  targetAudience?: string | null;
  marketAnalysis?: string | null;
  nextSteps?: string | null;
  imageUrl?: string | null;
  analysisConfidence?: number | null;
  analysisNotes?: string | null;
}): Promise<number> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    const result = await db.insert(generatedOffers).values(data);
    return result[0]?.insertId || 0;
  } catch (error) {
    console.error("[Database] Failed to create generated offer:", error);
    throw error;
  }
}

export async function getGeneratedOfferById(offerId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get offer: database not available");
    return undefined;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    const result = await db
      .select()
      .from(generatedOffers)
      .where(and(
        eq(generatedOffers.id, offerId),
        eq(generatedOffers.userId, userId)
      ))
      .limit(1);
    
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get offer:", error);
    return undefined;
  }
}

export async function getUserGeneratedOffers(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get offers: database not available");
    return [];
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    const result = await db
      .select()
      .from(generatedOffers)
      .where(and(
        eq(generatedOffers.userId, userId),
        eq(generatedOffers.status, "active")
      ))
      .orderBy(desc(generatedOffers.createdAt))
      .limit(limit)
      .offset(offset);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get user offers:", error);
    return [];
  }
}

export async function updateGeneratedOffer(offerId: number, userId: number, data: Partial<{
  title: string;
  professionalDescription: string;
  sellingStrategy: string;
  keyDifferentials: string;
  recommendedPrice: number;
  priceJustification: string;
  callToAction: string;
  targetAudience: string;
  marketAnalysis: string;
  nextSteps: string;
  status: "active" | "archived" | "deleted" | "draft";
  viewCount: number;
}>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update offer: database not available");
    return false;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    await db
      .update(generatedOffers)
      .set(data)
      .where(and(
        eq(generatedOffers.id, offerId),
        eq(generatedOffers.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to update offer:", error);
    return false;
  }
}

export async function deleteGeneratedOffer(offerId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete offer: database not available");
    return false;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    await db
      .update(generatedOffers)
      .set({ status: "deleted" })
      .where(and(
        eq(generatedOffers.id, offerId),
        eq(generatedOffers.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete offer:", error);
    return false;
  }
}

export async function archiveGeneratedOffer(offerId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot archive offer: database not available");
    return false;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    await db
      .update(generatedOffers)
      .set({ status: "archived" })
      .where(and(
        eq(generatedOffers.id, offerId),
        eq(generatedOffers.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to archive offer:", error);
    return false;
  }
}

export async function incrementOfferViewCount(offerId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot increment view count: database not available");
    return;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    await db
      .update(generatedOffers)
      .set({ viewCount: sql`${generatedOffers.viewCount} + 1` })
      .where(eq(generatedOffers.id, offerId));
  } catch (error) {
    console.error("[Database] Failed to increment view count:", error);
  }
}

export async function getUserGeneratedOffersCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot count offers: database not available");
    return 0;
  }

  try {
    const { generatedOffers } = await import("../drizzle/schema");
    const result = await db
      .select({ count: count() })
      .from(generatedOffers)
      .where(and(
        eq(generatedOffers.userId, userId),
        eq(generatedOffers.status, "active")
      ));
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to count offers:", error);
    return 0;
  }
}

/**
 * Offer Comparisons Functions
 */

export async function createOfferComparison(data: {
  userId: number;
  offerId1: number;
  offerId2: number;
  notes?: string | null;
  selectedOfferId?: number | null;
}) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  try {
    const { offerComparisons } = await import("../drizzle/schema");
    const result = await db.insert(offerComparisons).values(data);
    return result[0]?.insertId || 0;
  } catch (error) {
    console.error("[Database] Failed to create comparison:", error);
    throw error;
  }
}

export async function getUserOfferComparisons(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get comparisons: database not available");
    return [];
  }

  try {
    const { offerComparisons, generatedOffers } = await import("../drizzle/schema");
    const result = await db
      .select()
      .from(offerComparisons)
      .where(eq(offerComparisons.userId, userId))
      .orderBy(desc(offerComparisons.createdAt))
      .limit(limit)
      .offset(offset);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get comparisons:", error);
    return [];
  }
}

export async function updateOfferComparison(comparisonId: number, userId: number, data: {
  notes?: string;
  selectedOfferId?: number | null;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update comparison: database not available");
    return false;
  }

  try {
    const { offerComparisons } = await import("../drizzle/schema");
    await db
      .update(offerComparisons)
      .set(data)
      .where(and(
        eq(offerComparisons.id, comparisonId),
        eq(offerComparisons.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to update comparison:", error);
    return false;
  }
}

/**
 * Feedback CRUD Functions
 */

export async function submitMessageFeedback(userId: number, data: {
  messageId: string;
  conversationId?: number;
  mode: string;
  rating: "positive" | "negative";
  comment?: string;
  responseContent?: string;
  userMessage?: string;
  responseTime?: number;
  confidence?: number;
}) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot submit feedback: database not available");
    return null;
  }
  try {
    const { messageFeedback } = await import("../drizzle/schema");
    const result = await db.insert(messageFeedback).values({
      userId,
      messageId: data.messageId,
      conversationId: data.conversationId,
      mode: data.mode,
      rating: data.rating,
      comment: data.comment,
      responseContent: data.responseContent,
      userMessage: data.userMessage,
      responseTime: data.responseTime,
      confidence: data.confidence,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return result;
  } catch (error) {
    console.error("[Database] Failed to submit feedback:", error);
    throw error;
  }
}

export async function getFeedbackByMode(userId: number, mode: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get feedback: database not available");
    return [];
  }
  try {
    const { messageFeedback } = await import("../drizzle/schema");
    const result = await db
      .select()
      .from(messageFeedback)
      .where(and(
        eq(messageFeedback.userId, userId),
        eq(messageFeedback.mode, mode)
      ))
      .orderBy(desc(messageFeedback.createdAt))
      .limit(limit)
      .offset(offset);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get feedback:", error);
    return [];
  }
}

export async function getFeedbackStats(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get feedback stats: database not available");
    return null;
  }
  try {
    const { messageFeedback } = await import("../drizzle/schema");
    
    // Get total feedback count
    const totalResult = await db
      .select({ count: count() })
      .from(messageFeedback)
      .where(eq(messageFeedback.userId, userId));
    
    // Get positive/negative breakdown
    const ratingBreakdown = await db
      .select({
        rating: messageFeedback.rating,
        count: count(),
      })
      .from(messageFeedback)
      .where(eq(messageFeedback.userId, userId))
      .groupBy(messageFeedback.rating);
    
    // Get feedback by mode
    const byMode = await db
      .select({
        mode: messageFeedback.mode,
        count: count(),
        positiveCount: sql`SUM(CASE WHEN ${messageFeedback.rating} = 'positive' THEN 1 ELSE 0 END)`,
        negativeCount: sql`SUM(CASE WHEN ${messageFeedback.rating} = 'negative' THEN 1 ELSE 0 END)`,
      })
      .from(messageFeedback)
      .where(eq(messageFeedback.userId, userId))
      .groupBy(messageFeedback.mode);
    
    const total = totalResult[0]?.count || 0;
    const positive = ratingBreakdown.find(r => r.rating === 'positive')?.count || 0;
    const negative = ratingBreakdown.find(r => r.rating === 'negative')?.count || 0;
    
    return {
      total,
      positive,
      negative,
      positivePercentage: total > 0 ? Math.round((positive / total) * 100) : 0,
      negativePercentage: total > 0 ? Math.round((negative / total) * 100) : 0,
      byMode: byMode.map(m => ({
        mode: m.mode,
        count: m.count || 0,
        positive: m.positiveCount || 0,
        negative: m.negativeCount || 0,
      })),
    };
  } catch (error) {
    console.error("[Database] Failed to get feedback stats:", error);
    return null;
  }
}

export async function deleteFeedback(feedbackId: number, userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete feedback: database not available");
    return false;
  }
  try {
    const { messageFeedback } = await import("../drizzle/schema");
    await db
      .delete(messageFeedback)
      .where(and(
        eq(messageFeedback.id, feedbackId),
        eq(messageFeedback.userId, userId)
      ));
    
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete feedback:", error);
    return false;
  }
}

export async function getAllFeedback(userId: number, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get all feedback: database not available");
    return [];
  }
  try {
    const { messageFeedback } = await import("../drizzle/schema");
    const result = await db
      .select()
      .from(messageFeedback)
      .where(eq(messageFeedback.userId, userId))
      .orderBy(desc(messageFeedback.createdAt))
      .limit(limit)
      .offset(offset);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get all feedback:", error);
    return [];
  }
}

import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, longtext } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  userType: varchar("userType", { length: 20 }),
  profilePicture: text("profilePicture"), // S3 URL to profile picture
  isAdmin: int("isAdmin").default(0).notNull(),
  onboardingCompleted: int("onboardingCompleted").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Cache table for storing AI response cache with TTL
 */
export const aiCache = mysqlTable("ai_cache", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  cacheKey: varchar("cacheKey", { length: 255 }).notNull().unique(),
  responseData: text("responseData").notNull(),
  inputHash: varchar("inputHash", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  hitCount: int("hitCount").default(0).notNull(),
});

export type AiCache = typeof aiCache.$inferSelect;
export type InsertAiCache = typeof aiCache.$inferInsert;

/**
 * Content history table for storing generated content
 */
export const contentHistory = mysqlTable("content_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  flowType: varchar("flowType", { length: 64 }).notNull(),
  inputData: text("inputData").notNull(),
  generatedContent: text("generatedContent").notNull(),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  tags: varchar("tags", { length: 255 }),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContentHistory = typeof contentHistory.$inferSelect;
export type InsertContentHistory = typeof contentHistory.$inferInsert;

/**
 * Analytics table for tracking user events and engagement
 */
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id),
  eventType: varchar("eventType", { length: 64 }).notNull(),
  eventData: text("eventData"),
  metadata: text("metadata"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

/**
 * Conversations table for storing user conversation history
 */
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  flowType: varchar("flowType", { length: 64 }).notNull(),
  messages: longtext("messages").notNull(),
  summary: text("summary"),
  status: mysqlEnum("status", ["active", "archived", "deleted"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastAccessedAt: timestamp("lastAccessedAt").defaultNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

/**
 * Admin settings table for system configuration
 */
export const adminSettings = mysqlTable("admin_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 128 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminSettings = typeof adminSettings.$inferSelect;
export type InsertAdminSettings = typeof adminSettings.$inferInsert;

/**
 * Password reset tokens table
 */
export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiry: timestamp("expiry").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;

/**
 * Audit logs table for tracking admin actions
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").references(() => users.id).notNull(),
  action: varchar("action", { length: 64 }).notNull(), // e.g., "DELETE_USER", "PROMOTE_USER", "ARCHIVE_CONVERSATION"
  targetType: varchar("targetType", { length: 64 }).notNull(), // e.g., "USER", "CONVERSATION"
  targetId: int("targetId").notNull(), // ID of the affected resource
  targetName: varchar("targetName", { length: 255 }), // Name/email of affected resource for reference
  details: text("details"), // JSON with additional context
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 or IPv6
  userAgent: text("userAgent"), // Browser/client info
  status: mysqlEnum("status", ["success", "failed"]).default("success").notNull(),
  errorMessage: text("errorMessage"), // If status is "failed"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;


/**
 * Usage limits table for tracking free tier usage
 */
export const usageLimits = mysqlTable("usage_limits", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull().unique(),
  plan: mysqlEnum("plan", ["free", "pro", "enterprise"]).default("free").notNull(),
  monthlyLimit: int("monthlyLimit").default(5).notNull(), // 5 for free, unlimited for paid
  usageCount: int("usageCount").default(0).notNull(), // Number of uses this month
  resetDate: timestamp("resetDate").notNull(), // Date when counter resets
  lastUsedAt: timestamp("lastUsedAt"), // Last time user used the AI
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UsageLimit = typeof usageLimits.$inferSelect;
export type InsertUsageLimit = typeof usageLimits.$inferInsert;

/**
 * Tasks table for Kanban Board
 */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["todo", "in-progress", "done"]).default("todo").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  taskType: varchar("taskType", { length: 64 }), // "prospecção", "gravação", "anúncio", "oferta", "reunião", "visita"
  dueDate: timestamp("dueDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;


/**
 * Notifications table for real-time alerts
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", ["info", "success", "warning", "error"]).default("info").notNull(),
  isRead: int("isRead").default(0).notNull(),
  actionUrl: varchar("actionUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Generated Offers table for storing AI-generated property offers
 */
export const generatedOffers = mysqlTable("generated_offers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  
  // Property metadata
  propertyType: mysqlEnum("propertyType", ["residential", "commercial", "land", "mixed"]).notNull(),
  propertyPrice: int("propertyPrice").notNull(),
  propertyLocation: varchar("propertyLocation", { length: 500 }).notNull(),
  propertyBedrooms: int("propertyBedrooms"),
  propertyBathrooms: int("propertyBathrooms"),
  propertyArea: int("propertyArea"),
  propertyDescription: text("propertyDescription"),
  propertyFeatures: text("propertyFeatures"), // JSON array stored as text
  
  // Generated offer details
  title: varchar("title", { length: 255 }).notNull(),
  professionalDescription: text("professionalDescription").notNull(),
  sellingStrategy: text("sellingStrategy").notNull(),
  keyDifferentials: text("keyDifferentials"), // JSON array stored as text
  recommendedPrice: int("recommendedPrice").notNull(),
  priceJustification: text("priceJustification").notNull(),
  callToAction: varchar("callToAction", { length: 500 }).notNull(),
  targetAudience: text("targetAudience"),
  marketAnalysis: text("marketAnalysis"),
  nextSteps: text("nextSteps"), // JSON array stored as text
  
  // Image analysis data
  imageUrl: varchar("imageUrl", { length: 500 }),
  analysisConfidence: int("analysisConfidence"), // 0-100
  analysisNotes: text("analysisNotes"),
  
  // Status and tracking
  status: mysqlEnum("status", ["draft", "active", "archived", "deleted"]).default("active").notNull(),
  viewCount: int("viewCount").default(0).notNull(),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GeneratedOffer = typeof generatedOffers.$inferSelect;
export type InsertGeneratedOffer = typeof generatedOffers.$inferInsert;

/**
 * Offer comparisons table for tracking which offers were compared
 */
export const offerComparisons = mysqlTable("offer_comparisons", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  
  // Offers being compared
  offerId1: int("offerId1").notNull().references(() => generatedOffers.id, { onDelete: "cascade" }),
  offerId2: int("offerId2").notNull().references(() => generatedOffers.id, { onDelete: "cascade" }),
  
  // Comparison notes
  notes: text("notes"),
  selectedOfferId: int("selectedOfferId").references(() => generatedOffers.id, { onDelete: "set null" }),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OfferComparison = typeof offerComparisons.$inferSelect;
export type InsertOfferComparison = typeof offerComparisons.$inferInsert;

/**
 * Message Feedback table for storing user feedback on AI responses
 */
export const messageFeedback = mysqlTable("message_feedback", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  messageId: varchar("messageId", { length: 255 }).notNull(), // Unique message identifier
  conversationId: int("conversationId").references(() => conversations.id, { onDelete: "cascade" }),
  mode: varchar("mode", { length: 64 }).notNull(), // AI mode: "killer-offer", "viral-content", "sales-script", "conversation-analysis", "data-analysis", "new-proposals"
  rating: mysqlEnum("rating", ["positive", "negative"]).notNull(), // thumbs up or down
  comment: text("comment"), // Optional user comment
  responseContent: text("responseContent"), // The AI response that was rated
  userMessage: text("userMessage"), // The user's message
  responseTime: int("responseTime"), // Time taken for AI to respond (ms)
  confidence: int("confidence"), // AI confidence level (0-100)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type MessageFeedback = typeof messageFeedback.$inferSelect;
export type InsertMessageFeedback = typeof messageFeedback.$inferInsert;


/**
 * Agent ICP (Ideal Customer Profile) table for storing agent profiles
 */
export const agentICP = mysqlTable("agent_icp", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  
  // Experience level
  experience: mysqlEnum("experience", ["beginner", "intermediate", "advanced", "expert"]).default("intermediate"),
  
  // Market focus
  marketSegment: mysqlEnum("marketSegment", ["residential", "commercial", "luxury", "mixed"]).default("residential"),
  priceRangeMin: int("priceRangeMin"),
  priceRangeMax: int("priceRangeMax"),
  targetGeography: text("targetGeography"), // JSON array of regions
  
  // Communication style
  communicationStyle: mysqlEnum("communicationStyle", ["formal", "casual", "professional", "friendly"]).default("professional"),
  contentTone: mysqlEnum("contentTone", ["aggressive", "persuasive", "consultative", "educational"]).default("consultative"),
  
  // Content preferences
  contentFormats: text("contentFormats"), // JSON array: ["reels", "stories", "carousel", "long-form", "email"]
  contentThemes: text("contentThemes"), // JSON array of themes
  
  // Specializations and selling points
  specializations: text("specializations"), // JSON array
  uniqueSellingPoints: text("uniqueSellingPoints"), // JSON array
  competitiveAdvantages: text("competitiveAdvantages"), // JSON array
  painPoints: text("painPoints"), // JSON array
  
  // Goals
  primaryGoal: text("primaryGoal"),
  secondaryGoals: text("secondaryGoals"), // JSON array
  
  // Content variation settings
  variationLevel: mysqlEnum("variationLevel", ["low", "medium", "high"]).default("high"),
  uniquenessThreshold: int("uniquenessThreshold").default(80), // 0-100
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AgentICP = typeof agentICP.$inferSelect;
export type InsertAgentICP = typeof agentICP.$inferInsert;

/**
 * Prompt variation history table for tracking which variations were used
 */
export const promptVariationHistory = mysqlTable("prompt_variation_history", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  mode: varchar("mode", { length: 64 }).notNull(), // AI mode
  variationPattern: text("variationPattern").notNull(), // The variation pattern used
  generatedContent: text("generatedContent").notNull(), // The generated content
  userInput: text("userInput").notNull(), // Original user input
  isCoherent: int("isCoherent").default(1), // Whether content was coherent with input
  userFeedback: mysqlEnum("userFeedback", ["positive", "negative", "neutral"]), // Optional user feedback
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PromptVariationHistory = typeof promptVariationHistory.$inferSelect;
export type InsertPromptVariationHistory = typeof promptVariationHistory.$inferInsert;

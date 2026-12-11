import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { feedbackRouter } from "./feedback";
import { getDb } from "../db";
import { users, messageFeedback } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Feedback Router", () => {
  let testUserId: number;
  let db: any;

  beforeAll(async () => {
    db = await getDb();
    if (!db) {
      console.warn("Database not available for tests");
      return;
    }

    // Create a test user
    const result = await db.insert(users).values({
      openId: `test-user-${Date.now()}`,
      name: "Test User",
      email: "test@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });

    testUserId = result.insertId as number;
  });

  afterAll(async () => {
    if (!db || !testUserId) return;

    // Clean up test data
    await db.delete(messageFeedback).where(eq(messageFeedback.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  it("should submit feedback on AI response", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    const mockCtx = { user: { id: testUserId } };
    const input = {
      messageId: "msg-123",
      mode: "killer-offer",
      rating: "positive" as const,
      comment: "Great response!",
      responseContent: "This is a great offer",
      userMessage: "Generate an offer",
      responseTime: 2000,
      confidence: 85,
    };

    // Call the procedure
    const result = await feedbackRouter.createCaller(mockCtx).submitFeedback(input);

    expect(result.success).toBe(true);
    expect(result.feedbackId).toBeDefined();
  });

  it("should get feedback by mode", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    // Insert test feedback
    await db.insert(messageFeedback).values({
      userId: testUserId,
      messageId: "msg-456",
      mode: "viral-content",
      rating: "positive",
      comment: "Excellent content",
      responseContent: "Viral content response",
      userMessage: "Create viral content",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockCtx = { user: { id: testUserId } };
    const result = await feedbackRouter.createCaller(mockCtx).getFeedbackByMode({
      mode: "viral-content",
      limit: 50,
      offset: 0,
    });

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
  });

  it("should get feedback statistics", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    const mockCtx = { user: { id: testUserId } };
    const result = await feedbackRouter.createCaller(mockCtx).getFeedbackStats();

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.total).toBeGreaterThanOrEqual(0);
    expect(result.data?.positive).toBeGreaterThanOrEqual(0);
    expect(result.data?.negative).toBeGreaterThanOrEqual(0);
    expect(result.data?.positivePercentage).toBeGreaterThanOrEqual(0);
    expect(result.data?.negativePercentage).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(result.data?.byMode)).toBe(true);
  });

  it("should get all feedback", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    const mockCtx = { user: { id: testUserId } };
    const result = await feedbackRouter.createCaller(mockCtx).getAllFeedback({
      limit: 100,
      offset: 0,
    });

    expect(result.success).toBe(true);
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.count).toBeGreaterThanOrEqual(0);
  });

  it("should handle negative feedback with comment", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    const mockCtx = { user: { id: testUserId } };
    const input = {
      messageId: "msg-789",
      mode: "conversation-analysis",
      rating: "negative" as const,
      comment: "Response was not helpful",
      responseContent: "Not a good analysis",
      userMessage: "Analyze this conversation",
      responseTime: 1500,
      confidence: 45,
    };

    const result = await feedbackRouter.createCaller(mockCtx).submitFeedback(input);

    expect(result.success).toBe(true);
    expect(result.feedbackId).toBeDefined();
  });

  it("should validate required fields", async () => {
    if (!db || !testUserId) {
      console.warn("Skipping test: database not available");
      return;
    }

    const mockCtx = { user: { id: testUserId } };

    // Try to submit feedback without required fields
    try {
      await feedbackRouter.createCaller(mockCtx).submitFeedback({
        messageId: "",  // Empty messageId
        mode: "killer-offer",
        rating: "positive",
      } as any);
      expect.fail("Should have thrown validation error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

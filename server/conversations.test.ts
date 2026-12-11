import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  createConversation,
  getUserConversations,
  getConversationById,
  updateConversation,
  deleteConversation,
} from "./db";

// Mock user ID for testing
const TEST_USER_ID = 1;

describe("Conversation History", () => {
  let conversationId: number;

  it("should create a new conversation", async () => {
    const conversation = await createConversation(TEST_USER_ID, {
      title: "Test Conversation",
      flowType: "viral-content",
      messages: JSON.stringify([
        { role: "user", content: "Hello" },
        { role: "assistant", content: "Hi there!" },
      ]),
      summary: "A test conversation",
      status: "active",
    });

    expect(conversation).toBeDefined();
    expect(conversation?.title).toBe("Test Conversation");
    expect(conversation?.flowType).toBe("viral-content");
    expect(conversation?.userId).toBe(TEST_USER_ID);

    if (conversation) {
      conversationId = conversation.id;
    }
  });

  it("should retrieve a conversation by ID", async () => {
    const conversation = await getConversationById(conversationId, TEST_USER_ID);

    expect(conversation).toBeDefined();
    expect(conversation?.id).toBe(conversationId);
    expect(conversation?.title).toBe("Test Conversation");
  });

  it("should list user conversations", async () => {
    const conversations = await getUserConversations(TEST_USER_ID);

    expect(Array.isArray(conversations)).toBe(true);
    expect(conversations.length).toBeGreaterThan(0);
    expect(conversations.some((c) => c.id === conversationId)).toBe(true);
  });

  it("should update a conversation", async () => {
    const updated = await updateConversation(conversationId, TEST_USER_ID, {
      title: "Updated Conversation Title",
      summary: "Updated summary",
    });

    expect(updated).toBeDefined();
    expect(updated?.title).toBe("Updated Conversation Title");
    expect(updated?.summary).toBe("Updated summary");
  });

  it("should delete a conversation (soft delete)", async () => {
    const success = await deleteConversation(conversationId, TEST_USER_ID);

    expect(success).toBe(true);

    // Verify it's marked as deleted
    const conversation = await getConversationById(conversationId, TEST_USER_ID);
    expect(conversation?.status).toBe("deleted");
  });

  it("should not return deleted conversations in list", async () => {
    const conversations = await getUserConversations(TEST_USER_ID);

    expect(
      conversations.some((c) => c.id === conversationId && c.status === "deleted")
    ).toBe(false);
  });
});

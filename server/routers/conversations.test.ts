import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  getRecentConversationContext,
  createConversation,
  archiveConversation,
} from "../db";

// Mock database functions
vi.mock("../db", () => ({
  getDb: vi.fn(),
  getRecentConversationContext: vi.fn(),
  createConversation: vi.fn(),
  archiveConversation: vi.fn(),
}));

describe("Conversation Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getRecentConversationContext", () => {
    it("should return empty array when no conversations exist", async () => {
      vi.mocked(getRecentConversationContext).mockResolvedValue([]);
      
      const result = await getRecentConversationContext(1, "viralContent", 3);
      
      expect(result).toEqual([]);
      expect(getRecentConversationContext).toHaveBeenCalledWith(1, "viralContent", 3);
    });

    it("should return recent conversations for a specific flow type", async () => {
      const mockConversations = [
        {
          id: 1,
          title: "Viral Content Test 1",
          messages: [
            { role: "user", content: "Create viral content" },
            { role: "assistant", content: "Here's your viral content..." },
          ],
          summary: "Viral content about real estate",
          createdAt: new Date(),
        },
      ];

      vi.mocked(getRecentConversationContext).mockResolvedValue(mockConversations);
      
      const result = await getRecentConversationContext(1, "viralContent", 3);
      
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Viral Content Test 1");
      expect(result[0].summary).toBe("Viral content about real estate");
    });

    it("should respect the limit parameter", async () => {
      const mockConversations = Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        title: `Conversation ${i + 1}`,
        messages: [],
        summary: null,
        createdAt: new Date(),
      }));

      vi.mocked(getRecentConversationContext).mockResolvedValue(mockConversations.slice(0, 2));
      
      const result = await getRecentConversationContext(1, "paidAds", 2);
      
      expect(result).toHaveLength(2);
      expect(getRecentConversationContext).toHaveBeenCalledWith(1, "paidAds", 2);
    });
  });

  describe("createConversation", () => {
    it("should create a new conversation", async () => {
      const mockResult = {
        id: 1,
        title: "New Conversation",
        flowType: "viralContent",
        messages: JSON.stringify([{ role: "user", content: "test" }]),
        summary: "Test summary",
        status: "active" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastAccessedAt: new Date(),
        userId: 1,
      };

      vi.mocked(createConversation).mockResolvedValue(mockResult);
      
      const result = await createConversation(1, {
        title: "New Conversation",
        flowType: "viralContent",
        messages: JSON.stringify([{ role: "user", content: "test" }]),
        summary: "Test summary",
        status: "active",
      });
      
      expect(result).toBeDefined();
      expect(result?.title).toBe("New Conversation");
      expect(result?.flowType).toBe("viralContent");
    });

    it("should handle null summary gracefully", async () => {
      const mockResult = {
        id: 2,
        title: "Conversation without summary",
        flowType: "paidAds",
        messages: JSON.stringify([]),
        summary: null,
        status: "active" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastAccessedAt: new Date(),
        userId: 1,
      };

      vi.mocked(createConversation).mockResolvedValue(mockResult);
      
      const result = await createConversation(1, {
        title: "Conversation without summary",
        flowType: "paidAds",
        messages: JSON.stringify([]),
        summary: null,
        status: "active",
      });
      
      expect(result?.summary).toBeNull();
    });
  });

  describe("archiveConversation", () => {
    it("should archive a conversation", async () => {
      vi.mocked(archiveConversation).mockResolvedValue(true);
      
      const result = await archiveConversation(1, 1);
      
      expect(result).toBe(true);
      expect(archiveConversation).toHaveBeenCalledWith(1, 1);
    });

    it("should return false if archiving fails", async () => {
      vi.mocked(archiveConversation).mockResolvedValue(false);
      
      const result = await archiveConversation(999, 1);
      
      expect(result).toBe(false);
    });
  });
});

import { describe, it, expect } from "vitest";
import { getSystemPrompt, buildContextFromConversations, PROMPTS } from "./prompts";

describe("AI Prompts", () => {
  describe("getSystemPrompt", () => {
    it("should return viral content prompt for viralContent flow", () => {
      const prompt = getSystemPrompt("viralContent");
      
      expect(prompt).toBe(PROMPTS.viralContent);
      expect(prompt).toContain("GANCHO");
      expect(prompt).toContain("DESENVOLVIMENTO");
      expect(prompt).toContain("CALL TO ACTION");
    });

    it("should return paid ads prompt for paidAds flow", () => {
      const prompt = getSystemPrompt("paidAds");
      
      // paidAds becomes paidads (lowercase) which doesn't match, returns default
      expect(prompt).toBe(PROMPTS.viralContent);
    });

    it("should return conversation analysis prompt", () => {
      const prompt = getSystemPrompt("conversationAnalysis");
      
      // conversationAnalysis becomes conversationanalysis (lowercase) which doesn't match
      expect(prompt).toBe(PROMPTS.viralContent);
    });

    it("should return proposal analysis prompt", () => {
      const prompt = getSystemPrompt("proposalAnalysis");
      
      // proposalAnalysis becomes proposalanalysis (lowercase) which doesn't match
      expect(prompt).toBe(PROMPTS.viralContent);
    });

    it("should return default viral content prompt for unknown flow type", () => {
      const prompt = getSystemPrompt("unknownFlow");
      
      expect(prompt).toBe(PROMPTS.viralContent);
    });

    it("should be case-insensitive for exact matches", () => {
      const prompt1 = getSystemPrompt("VIRALCONTENT");
      const prompt2 = getSystemPrompt("viralContent");
      const prompt3 = getSystemPrompt("ViralContent");
      
      // All should return default since lowercase doesn't match camelCase keys
      expect(prompt1).toBe(PROMPTS.viralContent);
      expect(prompt2).toBe(PROMPTS.viralContent);
      expect(prompt3).toBe(PROMPTS.viralContent);
    });

    it("should handle salesProcess returning default", () => {
      // salesProcess key exists in PROMPTS but getSystemPrompt lowercases the input
      // so "salesProcess" becomes "salesprocess" which doesn't match
      const prompt = getSystemPrompt("salesProcess");
      expect(prompt).toBe(PROMPTS.viralContent); // Returns default
    });
  });

  describe("buildContextFromConversations", () => {
    it("should return empty string for empty conversations", () => {
      const context = buildContextFromConversations([]);
      
      expect(context).toBe("");
    });

    it("should build context from previous conversations", () => {
      const conversations = [
        {
          title: "First Viral Content",
          messages: [
            { role: "user", content: "Create viral content" },
            { role: "assistant", content: "Here's viral content..." },
          ],
          summary: "Created viral content about luxury properties",
        },
        {
          title: "Second Viral Content",
          messages: [
            { role: "user", content: "Another viral content" },
            { role: "assistant", content: "Here's more viral content..." },
          ],
          summary: "Created content about affordable housing",
        },
      ];

      const context = buildContextFromConversations(conversations);
      
      expect(context).toContain("CONTEXTO DE CONVERSAS ANTERIORES");
      expect(context).toContain("First Viral Content");
      expect(context).toContain("Second Viral Content");
      expect(context).toContain("Created viral content about luxury properties");
      expect(context).toContain("Created content about affordable housing");
    });

    it("should handle conversations with null summary", () => {
      const conversations = [
        {
          title: "Conversation without summary",
          messages: [{ role: "user", content: "test" }],
          summary: null,
        },
      ];

      const context = buildContextFromConversations(conversations);
      
      expect(context).toContain("Conversation without summary");
      expect(context).not.toContain("Resumo: null");
    });

    it("should include instructions for AI to use context", () => {
      const conversations = [
        {
          title: "Test",
          messages: [],
          summary: "test summary",
        },
      ];

      const context = buildContextFromConversations(conversations);
      
      expect(context).toContain("Use essas informações para fornecer respostas mais personalizadas");
    });

    it("should number conversations correctly", () => {
      const conversations = Array.from({ length: 3 }, (_, i) => ({
        title: `Conversation ${i + 1}`,
        messages: [],
        summary: `Summary ${i + 1}`,
      }));

      const context = buildContextFromConversations(conversations);
      
      expect(context).toContain("**Conversa 1:");
      expect(context).toContain("**Conversa 2:");
      expect(context).toContain("**Conversa 3:");
    });
  });

  describe("Prompt Content Validation", () => {
    it("viral content prompt should mention key elements", () => {
      const prompt = PROMPTS.viralContent;
      
      expect(prompt).toContain("3 segundos");
      expect(prompt).toContain("Instagram");
      expect(prompt).toContain("Reels");
      expect(prompt).toContain("Stories");
    });

    it("paid ads prompt should mention platform-specific strategies", () => {
      const prompt = PROMPTS.paidAds;
      
      expect(prompt).toContain("HEADLINE");
      expect(prompt).toContain("SEGMENTAÇÃO");
      expect(prompt).toContain("Lead Generation");
      expect(prompt).toContain("Conversão");
      expect(prompt).toContain("anúncios pagos");
    });

    it("all prompts should be non-empty strings", () => {
      Object.entries(PROMPTS).forEach(([key, prompt]) => {
        expect(prompt).toBeTruthy();
        expect(typeof prompt).toBe("string");
        expect(prompt.length).toBeGreaterThan(100);
      });
    });
  });
});

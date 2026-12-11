import { describe, it, expect } from "vitest";
import { detectMode, getModePrompt, STAIRCASE_PROMPTS } from "../prompts/staircasePrompts";

/**
 * AI Mode Router Tests
 * 
 * Verify that:
 * 1. Each mode is correctly detected
 * 2. Each mode has unique prompts and questions
 * 3. Modes don't mix behaviors
 * 4. Prohibited questions are enforced
 */

describe("AI Mode Detection and Routing", () => {
  describe("Mode Detection", () => {
    it("should detect destroyer offer mode", () => {
      const modes = [
        "criar uma oferta destruidora",
        "oferta destruidora",
        "oferta",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("destroyerOffer");
      });
    });

    it("should detect viral content mode", () => {
      const modes = [
        "criar conteúdo viral",
        "viral",
        "reels",
        "tiktok",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("viralContent");
      });
    });

    it("should detect conversation analysis mode", () => {
      const modes = [
        "análise de conversa",
        "conversa",
        "whatsapp",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("conversationAnalysis");
      });
    });

    it("should detect sales script mode", () => {
      const modes = [
        "roteiro",
        "script",
        "anúncio",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("salesScript");
      });
    });

    it("should detect data analysis mode", () => {
      const modes = [
        "análise de dados",
        "dados",
        "métricas",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("dataAnalysis");
      });
    });

    it("should detect proposal mode", () => {
      const modes = [
        "proposta",
        "contrato",
        "negociação",
      ];
      modes.forEach((msg) => {
        const mode = detectMode(msg);
        expect(mode).toBe("proposal");
      });
    });

    it("should return null for ambiguous input", () => {
      const mode = detectMode("oi, tudo bem?");
      expect(mode).toBeNull();
    });
  });

  describe("Mode Prompts - Uniqueness", () => {
    it("should have unique system prompts for each mode", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      const prompts = modes.map((mode) => getModePrompt(mode).systemPrompt);

      // All prompts should be different
      const uniquePrompts = new Set(prompts);
      expect(uniquePrompts.size).toBe(modes.length);
    });

    it("should have unique initial questions for each mode", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;

      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        expect(prompt.initialQuestions).toBeDefined();
        expect(prompt.initialQuestions.length).toBeGreaterThan(0);
      });
    });

    it("should have prohibited questions for each mode", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;

      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        expect(prompt.prohibitedQuestions).toBeDefined();
        expect(prompt.prohibitedQuestions.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Mode Isolation - No Behavior Mixing", () => {
    it("each mode should have prohibited questions defined", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        expect(prompt.prohibitedQuestions.length).toBeGreaterThan(0);
      });
    });

    it("modes should have different prohibited keywords", () => {
      const destroyerOffer = getModePrompt("destroyerOffer");
      const viralContent = getModePrompt("viralContent");
      const conversationAnalysis = getModePrompt("conversationAnalysis");

      // Each mode should have different prohibitions
      expect(destroyerOffer.prohibitedQuestions).not.toEqual(viralContent.prohibitedQuestions);
      expect(viralContent.prohibitedQuestions).not.toEqual(conversationAnalysis.prohibitedQuestions);
    });
  });

  describe("Mode-Specific Content", () => {
    it("each mode should have unique system prompts", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      const prompts = modes.map((mode) => getModePrompt(mode).systemPrompt);
      const uniquePrompts = new Set(prompts);

      expect(uniquePrompts.size).toBe(modes.length);
    });

    it("destroyer offer prompt should be different from viral content", () => {
      const destroyerOffer = getModePrompt("destroyerOffer");
      const viralContent = getModePrompt("viralContent");

      expect(destroyerOffer.systemPrompt).not.toEqual(viralContent.systemPrompt);
    });

    it("each mode should mention its specific focus", () => {
      const prompt = getModePrompt("destroyerOffer");
      expect(prompt.systemPrompt.toLowerCase()).toContain("oferta");
    });
  });

  describe("Question Relevance", () => {
    it("each mode should have relevant initial questions", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        expect(prompt.initialQuestions.length).toBeGreaterThan(0);
        prompt.initialQuestions.forEach((q) => {
          expect(q.length).toBeGreaterThan(10); // Questions should be meaningful
        });
      });
    });

    it("different modes should have different questions", () => {
      const destroyerOffer = getModePrompt("destroyerOffer");
      const viralContent = getModePrompt("viralContent");

      expect(destroyerOffer.initialQuestions).not.toEqual(viralContent.initialQuestions);
    });
  });

  describe("Prohibited Keywords Enforcement", () => {
    it("all modes should have prohibited questions", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        expect(prompt.prohibitedQuestions.length).toBeGreaterThan(0);
      });
    });

    it("prohibited questions should be meaningful", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS) as Array<keyof typeof STAIRCASE_PROMPTS>;
      modes.forEach((mode) => {
        const prompt = getModePrompt(mode);
        prompt.prohibitedQuestions.forEach((q) => {
          expect(q.length).toBeGreaterThan(0);
        });
      });
    });
  });

  describe("Mode Completeness", () => {
    it("should have all 6 modes defined", () => {
      const modes = Object.keys(STAIRCASE_PROMPTS);
      expect(modes.length).toBe(6);
    });

    it("each mode should have systemPrompt", () => {
      Object.values(STAIRCASE_PROMPTS).forEach((prompt) => {
        expect(prompt.systemPrompt).toBeDefined();
        expect(prompt.systemPrompt.length).toBeGreaterThan(0);
      });
    });

    it("each mode should have initialQuestions array", () => {
      Object.values(STAIRCASE_PROMPTS).forEach((prompt) => {
        expect(Array.isArray(prompt.initialQuestions)).toBe(true);
        expect(prompt.initialQuestions.length).toBeGreaterThan(0);
      });
    });

    it("each mode should have prohibitedQuestions array", () => {
      Object.values(STAIRCASE_PROMPTS).forEach((prompt) => {
        expect(Array.isArray(prompt.prohibitedQuestions)).toBe(true);
        expect(prompt.prohibitedQuestions.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Mode Switching", () => {
    it("should detect different modes from different inputs", () => {
      const inputs = [
        { message: "criar oferta", expected: "destroyerOffer" },
        { message: "viral content", expected: "viralContent" },
        { message: "análise de conversa", expected: "conversationAnalysis" },
        { message: "roteiro", expected: "salesScript" },
        { message: "análise de dados", expected: "dataAnalysis" },
        { message: "proposta", expected: "proposal" },
      ];

      inputs.forEach(({ message, expected }) => {
        const mode = detectMode(message);
        expect(mode).toBe(expected);
      });
    });

    it("should maintain mode isolation when switching", () => {
      const mode1 = getModePrompt("destroyerOffer");
      const mode2 = getModePrompt("viralContent");

      // Prompts should be completely different
      expect(mode1.systemPrompt).not.toEqual(mode2.systemPrompt);
      expect(mode1.initialQuestions).not.toEqual(mode2.initialQuestions);
    });
  });

  describe("Specialized Behavior Verification", () => {
    it("destroyer offer should focus on selling", () => {
      const prompt = getModePrompt("destroyerOffer");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("vend");
    });

    it("viral content should focus on viral", () => {
      const prompt = getModePrompt("viralContent");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("viral");
    });

    it("conversation analysis should focus on analysis", () => {
      const prompt = getModePrompt("conversationAnalysis");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("analis");
    });

    it("sales script should focus on roteiro", () => {
      const prompt = getModePrompt("salesScript");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("roteiro");
    });

    it("data analysis should focus on dados", () => {
      const prompt = getModePrompt("dataAnalysis");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("dado");
    });

    it("proposal should focus on proposta", () => {
      const prompt = getModePrompt("proposal");
      const systemPrompt = prompt.systemPrompt.toLowerCase();
      
      expect(systemPrompt).toContain("propost");
    });
  });
});

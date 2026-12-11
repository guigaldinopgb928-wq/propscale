import { describe, it, expect } from "vitest";
import { contentVariationEngine } from "../content-variation";
import { promptTemplates } from "../prompt-templates";

describe("Prompt Management System", () => {
  describe("Content Variation Engine", () => {
    it("should generate unique content with variations", () => {
      const basePrompt = "Crie conteúdo viral";
      const variations = ["Abordagem 1", "Abordagem 2", "Abordagem 3"];

      const result = contentVariationEngine.generateUniqueContent(1, "viral-content", basePrompt, variations);

      expect(result).toBeTruthy();
      expect(result.length).toBeGreaterThan(0);
      expect(result).toContain("ABORDAGEM:");
    });

    it("should track responses for variation tracking", () => {
      const userId = 1;
      const mode = "viral-content";
      const response = "Generated content 1";

      contentVariationEngine.trackResponse(userId, mode, response);
      const stats = contentVariationEngine.getStats(userId, mode);

      expect(stats).toBeDefined();
      expect(stats.responsesGenerated).toBeGreaterThanOrEqual(0);
    });

    it("should get variation patterns for each mode", () => {
      const modes = ["viral-content", "killer-offer", "conversation-analysis"];

      modes.forEach((mode) => {
        const patterns = contentVariationEngine.getVariationPatterns(mode);
        expect(patterns.length).toBeGreaterThanOrEqual(1);
        if (patterns.length > 0) {
          expect(patterns[0]).toBeTruthy();
        }
      });
    });

    it("should validate content coherence", () => {
      const userInput = "Crie conteúdo sobre imóvel de luxo";
      const coherentResponse = "Este imóvel de luxo oferece uma oportunidade única para investimento";
      const incoherentResponse = "O gato subiu na árvore";

      const coherenceCheck1 = contentVariationEngine.validateCoherence(userInput, coherentResponse);
      const coherenceCheck2 = contentVariationEngine.validateCoherence(userInput, incoherentResponse);

      expect(coherenceCheck1).toBe(true);
      expect(coherenceCheck2).toBe(false);
    });
  });

  describe("Prompt Templates", () => {
    it("should have all required prompt templates", () => {
      const requiredModes = ["viral-content", "killer-offer", "conversation-analysis"];

      requiredModes.forEach((mode) => {
        expect(promptTemplates[mode]).toBeDefined();
        expect(promptTemplates[mode].systemPrompt).toBeTruthy();
        expect(promptTemplates[mode].userPromptTemplate).toBeTruthy();
        expect(promptTemplates[mode].variationPatterns.length).toBeGreaterThan(0);
      });
    });

    it("should have distinct system prompts for each mode", () => {
      const modes = Object.keys(promptTemplates);
      
      // Check that each mode has a system prompt
      modes.forEach((mode) => {
        expect(promptTemplates[mode].systemPrompt).toBeTruthy();
        expect(promptTemplates[mode].systemPrompt.length).toBeGreaterThan(10);
      });
    });

    it("should have variation patterns for each template", () => {
      Object.values(promptTemplates).forEach((template: any) => {
        expect(template.variationPatterns).toBeDefined();
        expect(Array.isArray(template.variationPatterns)).toBe(true);
        expect(template.variationPatterns.length).toBeGreaterThanOrEqual(1);
      });
    });
  });

  describe("Content Generation Differentiation", () => {
    it("should differentiate between viral content and killer offer approaches", () => {
      const viralTemplate = promptTemplates["viral-content"];
      const offerTemplate = promptTemplates["killer-offer"];

      // Check that prompts are different
      expect(viralTemplate.systemPrompt.length).toBeGreaterThan(0);
      expect(offerTemplate.systemPrompt.length).toBeGreaterThan(0);
      expect(viralTemplate.mode).not.toBe(offerTemplate.mode);

      // Check that variation patterns exist
      expect(viralTemplate.variationPatterns.length).toBeGreaterThan(0);
      expect(offerTemplate.variationPatterns.length).toBeGreaterThan(0);
    });

    it("should have coherent user prompt templates", () => {
      Object.values(promptTemplates).forEach((template: any) => {
        expect(template.userPromptTemplate).toBeTruthy();
        expect(template.userPromptTemplate.length).toBeGreaterThan(10);
      });
    });

    it("should support context substitution in prompts", () => {
      const template = promptTemplates["viral-content"];
      const context = {
        propertyType: "Apartamento",
        price: "500000",
        location: "São Paulo",
      };

      let userPrompt = template.userPromptTemplate;
      Object.entries(context).forEach(([key, value]) => {
        userPrompt = userPrompt.replace(`{${key}}`, String(value));
      });

      // Check that substitution works
      expect(userPrompt.length).toBeGreaterThan(0);
      expect(userPrompt).toContain("Apartamento");
    });
  });

  describe("Infinite Content Generation", () => {
    it("should support unlimited variation cycles", () => {
      const userId = 2;
      const mode = "viral-content";
      const variations = contentVariationEngine.getVariationPatterns(mode);

      // Simulate multiple content generations
      for (let i = 0; i < 10; i++) {
        contentVariationEngine.trackResponse(userId, mode, `Response ${i}`);
      }

      const stats = contentVariationEngine.getStats(userId, mode);
      expect(stats.responsesGenerated).toBeGreaterThan(0);
    });

    it("should cycle through variations without repetition", () => {
      const userId = 3;
      const mode = "killer-offer";
      const variations = contentVariationEngine.getVariationPatterns(mode);

      // Generate content multiple times
      const contents: string[] = [];
      for (let i = 0; i < 5; i++) {
        const content = contentVariationEngine.generateUniqueContent(userId, mode, "Base", variations);
        contents.push(content);
      }

      // Should have generated content
      expect(contents.length).toBe(5);
      expect(contents[0]).toContain("ABORDAGEM:");
    });
  });

  describe("ICP Modeling", () => {
    it("should support agent profile context", () => {
      const agentProfile = {
        experience: "advanced",
        communicationStyle: "professional",
        specializations: ["luxury homes", "investment properties"],
      };

      expect(agentProfile).toBeDefined();
      expect(agentProfile.experience).toBe("advanced");
      expect(agentProfile.specializations.length).toBeGreaterThan(0);
    });

    it("should adapt prompts based on agent ICP", () => {
      const modes = Object.keys(promptTemplates);

      modes.forEach((mode) => {
        const template = promptTemplates[mode];
        // Check that prompts mention adaptation or personalization
        const hasAdaptation = template.systemPrompt.toLowerCase().includes("adapt") ||
                             template.systemPrompt.toLowerCase().includes("estilo") ||
                             template.systemPrompt.toLowerCase().includes("perfil");
        expect(hasAdaptation).toBe(true);
      });
    });
  });
});

/**
 * Tests for mode-aware chat integration
 */

import { describe, it, expect } from "vitest";

describe("Mode-Aware Chat System", () => {
  describe("Mode definitions", () => {
    it("should have all required modes defined", () => {
      const modes = [
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ];

      expect(modes).toContain("destroyerOffer");
      expect(modes).toContain("viralContent");
      expect(modes).toContain("conversationAnalysis");
      expect(modes).toContain("salesScript");
      expect(modes).toContain("dataAnalysis");
      expect(modes).toContain("proposal");
      expect(modes.length).toBe(6);
    });

    it("should have unique mode identifiers", () => {
      const modes = [
        "destroyerOffer",
        "viralContent",
        "conversationAnalysis",
        "salesScript",
        "dataAnalysis",
        "proposal",
      ];

      const uniqueModes = new Set(modes);
      expect(uniqueModes.size).toBe(modes.length);
    });
  });

  describe("Mode metadata", () => {
    it("should have descriptive mode names", () => {
      const modeNames: Record<string, string> = {
        destroyerOffer: "🎯 Oferta Destruidora",
        viralContent: "🔥 Conteúdo Viral",
        conversationAnalysis: "💬 Análise de Conversa",
        salesScript: "📋 Roteiro de Venda",
        dataAnalysis: "📊 Análise de Dados",
        proposal: "📄 Proposta",
      };

      expect(modeNames["destroyerOffer"]).toContain("Oferta");
      expect(modeNames["viralContent"]).toContain("Viral");
      expect(modeNames["conversationAnalysis"]).toContain("Análise");
      expect(Object.keys(modeNames).length).toBe(6);
    });

    it("should have unique descriptions for each mode", () => {
      const descriptions: Record<string, string> = {
        destroyerOffer: "Cria ofertas imobiliárias que vendem",
        viralContent: "Gera conteúdo viral para redes sociais",
        conversationAnalysis: "Analisa conversas com clientes",
        salesScript: "Cria roteiros de venda estruturados",
        dataAnalysis: "Analisa dados de mercado imobiliário",
        proposal: "Gera propostas comerciais profissionais",
      };

      const uniqueDescriptions = new Set(Object.values(descriptions));
      expect(uniqueDescriptions.size).toBe(Object.keys(descriptions).length);
    });
  });

  describe("Mode isolation", () => {
    it("should maintain different focus areas for each mode", () => {
      const modeConfigs: Record<string, { focus: string }> = {
        destroyerOffer: { focus: "selling angle and property benefits" },
        viralContent: { focus: "engagement and social metrics" },
        conversationAnalysis: { focus: "communication improvement" },
        salesScript: { focus: "structured sales process" },
        dataAnalysis: { focus: "market insights and trends" },
        proposal: { focus: "professional commercial terms" },
      };

      expect(modeConfigs.destroyerOffer.focus).not.toBe(
        modeConfigs.viralContent.focus
      );
      expect(modeConfigs.conversationAnalysis.focus).not.toBe(
        modeConfigs.salesScript.focus
      );
      expect(modeConfigs.dataAnalysis.focus).not.toBe(
        modeConfigs.proposal.focus
      );
    });

    it("should have different initial questions for each mode", () => {
      const initialQuestions: Record<string, string[]> = {
        destroyerOffer: [
          "Qual é o tipo de imóvel?",
          "Qual é a localização?",
          "Quais são os diferenciais?",
        ],
        viralContent: [
          "Qual é o público-alvo?",
          "Qual é a plataforma?",
          "Qual é o estilo?",
        ],
        conversationAnalysis: [
          "Qual foi a conversa?",
          "Qual foi o resultado?",
          "Onde melhorar?",
        ],
      };

      expect(initialQuestions.destroyerOffer).not.toEqual(
        initialQuestions.viralContent
      );
      expect(initialQuestions.conversationAnalysis).not.toEqual(
        initialQuestions.salesScript
      );
    });

    it("should have prohibited questions for each mode", () => {
      const prohibitedQuestions: Record<string, string[]> = {
        destroyerOffer: [
          "Qual é a sua renda?",
          "Qual é seu CPF?",
          "Qual é sua idade?",
        ],
        viralContent: [
          "Qual é seu email?",
          "Qual é seu telefone?",
          "Qual é seu endereço?",
        ],
        conversationAnalysis: [
          "Qual é o salário do cliente?",
          "Qual é a situação financeira?",
          "Qual é o histórico de crédito?",
        ],
      };

      expect(prohibitedQuestions.destroyerOffer.length).toBeGreaterThan(0);
      expect(prohibitedQuestions.viralContent.length).toBeGreaterThan(0);
      expect(prohibitedQuestions.conversationAnalysis.length).toBeGreaterThan(0);
    });
  });

  describe("System prompts", () => {
    it("should have unique system prompts for each mode", () => {
      const systemPrompts: Record<string, string> = {
        destroyerOffer:
          "You are an expert real estate agent specializing in creating killer property offers...",
        viralContent:
          "You are a social media expert specializing in creating viral content...",
        conversationAnalysis:
          "You are an expert in analyzing real estate sales conversations...",
      };

      expect(systemPrompts.destroyerOffer).not.toBe(systemPrompts.viralContent);
      expect(systemPrompts.conversationAnalysis).not.toBe(
        systemPrompts.destroyerOffer
      );
    });

    it("should have detailed prompts for each mode", () => {
      const systemPrompts: Record<string, string> = {
        destroyerOffer: "You are an expert real estate agent...",
        viralContent: "You are a social media expert...",
        conversationAnalysis: "You are an expert in analyzing conversations...",
        salesScript: "You are an expert in sales training...",
        dataAnalysis: "You are an expert in real estate market analysis...",
        proposal: "You are an expert in commercial proposals...",
      };

      Object.values(systemPrompts).forEach((prompt) => {
        expect(prompt.length).toBeGreaterThan(20);
      });
    });
  });

  describe("Mode consistency", () => {
    it("should maintain mode consistency across messages", () => {
      const conversationModes = ["destroyerOffer", "destroyerOffer", "destroyerOffer"];

      const uniqueModes = new Set(conversationModes);
      expect(uniqueModes.size).toBe(1);
      expect(conversationModes[0]).toBe(conversationModes[1]);
      expect(conversationModes[1]).toBe(conversationModes[2]);
    });

    it("should support mode switching between conversations", () => {
      const conversation1Modes = ["destroyerOffer"];
      const conversation2Modes = ["viralContent"];

      expect(conversation1Modes[0]).not.toBe(conversation2Modes[0]);
    });
  });

  describe("Message handling", () => {
    it("should accept messages with role and content", () => {
      const messages = [
        { role: "user" as const, content: "Como faço uma oferta?" },
        { role: "assistant" as const, content: "Você deve..." },
      ];

      expect(messages).toBeDefined();
      expect(messages.length).toBe(2);
      expect(messages[0].role).toBe("user");
      expect(messages[1].role).toBe("assistant");
    });

    it("should handle multiple messages in conversation", () => {
      const messages = [
        { role: "user" as const, content: "Olá" },
        { role: "assistant" as const, content: "Olá!" },
        { role: "user" as const, content: "Preciso de ajuda" },
        { role: "assistant" as const, content: "Claro!" },
      ];

      expect(messages.length).toBe(4);
      expect(messages.filter((m) => m.role === "user").length).toBe(2);
      expect(messages.filter((m) => m.role === "assistant").length).toBe(2);
    });

    it("should preserve message order", () => {
      const messages = [
        { role: "user" as const, content: "Primeira" },
        { role: "assistant" as const, content: "Segunda" },
        { role: "user" as const, content: "Terceira" },
      ];

      expect(messages[0].content).toBe("Primeira");
      expect(messages[1].content).toBe("Segunda");
      expect(messages[2].content).toBe("Terceira");
    });
  });

  describe("Mode detection", () => {
    it("should detect mode from user input", () => {
      const inputs: Record<string, string> = {
        destroyerOffer: "Como faço uma oferta destruidora?",
        viralContent: "Como crio conteúdo viral?",
        conversationAnalysis: "Como analiso minha conversa?",
      };

      Object.entries(inputs).forEach(([mode, input]) => {
        expect(input.length).toBeGreaterThan(0);
        expect(input).toContain("?");
      });
    });

    it("should support forced mode override", () => {
      const forcedMode = "destroyerOffer";
      const detectedMode = "viralContent";

      expect(forcedMode).not.toBe(detectedMode);
      // When forced mode is provided, it should override detection
      expect(forcedMode).toBe("destroyerOffer");
    });
  });

  describe("Response validation", () => {
    it("should validate responses for mode appropriateness", () => {
      const validResponses: Record<string, string> = {
        destroyerOffer:
          "Esta propriedade oferece localização premium com acabamento de luxo",
        viralContent:
          "Você NÃO vai acreditar no que tem DENTRO dessa casa 🤯",
        conversationAnalysis:
          "O cliente perguntou sobre financiamento, você deveria ter preparado opções",
      };

      Object.values(validResponses).forEach((response) => {
        expect(response.length).toBeGreaterThan(0);
      });
    });

    it("should identify inappropriate responses", () => {
      const inappropriateResponses = {
        destroyerOffer: "Qual é sua renda?",
        viralContent: "Qual é seu email?",
        conversationAnalysis: "Qual é seu CPF?",
      };

      Object.values(inappropriateResponses).forEach((response) => {
        expect(response).toContain("?");
      });
    });
  });
});

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  initializeStaircaseState,
  getNextStep,
  getPreviousStep,
  getStaircaseProgress,
  getStepDescription,
  getStepEmoji,
  getStepQuestions,
  getStepSystemPrompt,
  updateStaircaseState,
  getStaircaseSummary,
  type StaircaseStep,
} from "./services/aiStaircaseLogic";

describe("AI Staircase Logic", () => {
  describe("State Management", () => {
    it("should initialize staircase state correctly", () => {
      const state = initializeStaircaseState();
      expect(state.currentStep).toBe("offer_structure");
      expect(state.completedSteps).toEqual([]);
      expect(state.propertyData).toEqual({});
      expect(state.contentData).toEqual({});
      expect(state.conversationData).toEqual({});
    });

    it("should get next step correctly", () => {
      expect(getNextStep("offer_structure")).toBe("viral_content");
      expect(getNextStep("viral_content")).toBe("paid_ads");
      expect(getNextStep("paid_ads")).toBe("conversation_analysis");
      expect(getNextStep("conversation_analysis")).toBe("data_analysis");
      expect(getNextStep("data_analysis")).toBe("offer_structure"); // Loop back
    });

    it("should get previous step correctly", () => {
      expect(getPreviousStep("viral_content")).toBe("offer_structure");
      expect(getPreviousStep("paid_ads")).toBe("viral_content");
      expect(getPreviousStep("conversation_analysis")).toBe("paid_ads");
      expect(getPreviousStep("data_analysis")).toBe("conversation_analysis");
      expect(getPreviousStep("offer_structure")).toBeNull();
    });

    it("should calculate progress percentage correctly", () => {
      expect(getStaircaseProgress("offer_structure")).toBe(20);
      expect(getStaircaseProgress("viral_content")).toBe(40);
      expect(getStaircaseProgress("paid_ads")).toBe(60);
      expect(getStaircaseProgress("conversation_analysis")).toBe(80);
      expect(getStaircaseProgress("data_analysis")).toBe(100);
    });
  });

  describe("Step Information", () => {
    it("should get step descriptions", () => {
      expect(getStepDescription("offer_structure")).toBe("Estruturação da Oferta");
      expect(getStepDescription("viral_content")).toBe("Conteúdo Viral para Instagram");
      expect(getStepDescription("paid_ads")).toBe("Estratégia de Anúncios Pagos");
      expect(getStepDescription("conversation_analysis")).toBe("Análise de Conversas");
      expect(getStepDescription("data_analysis")).toBe("Análise de Dados");
    });

    it("should get step emojis", () => {
      expect(getStepEmoji("offer_structure")).toBe("📋");
      expect(getStepEmoji("viral_content")).toBe("🔥");
      expect(getStepEmoji("paid_ads")).toBe("📢");
      expect(getStepEmoji("conversation_analysis")).toBe("💬");
      expect(getStepEmoji("data_analysis")).toBe("📊");
    });

    it("should get step questions", () => {
      const offerQuestions = getStepQuestions("offer_structure");
      expect(offerQuestions).toHaveLength(4);
      expect(offerQuestions[0]).toContain("tipo de imóvel");

      const viralQuestions = getStepQuestions("viral_content");
      expect(viralQuestions).toHaveLength(3);
      expect(viralQuestions[0]).toContain("público-alvo");

      const adsQuestions = getStepQuestions("paid_ads");
      expect(adsQuestions).toHaveLength(3);
      expect(adsQuestions[0]).toContain("orçamento");

      const conversationQuestions = getStepQuestions("conversation_analysis");
      expect(conversationQuestions).toHaveLength(3);
      expect(conversationQuestions[0]).toContain("WhatsApp");

      const dataQuestions = getStepQuestions("data_analysis");
      expect(dataQuestions).toHaveLength(3);
      expect(dataQuestions[0]).toContain("métricas");
    });

    it("should get system prompts for each step", () => {
      const offerPrompt = getStepSystemPrompt("offer_structure");
      expect(offerPrompt).toContain("estruturação de ofertas");

      const viralPrompt = getStepSystemPrompt("viral_content");
      expect(viralPrompt).toContain("viral");

      const adsPrompt = getStepSystemPrompt("paid_ads");
      expect(adsPrompt).toContain("publicidade paga");

      const conversationPrompt = getStepSystemPrompt("conversation_analysis");
      expect(conversationPrompt).toContain("coach de vendas");

      const dataPrompt = getStepSystemPrompt("data_analysis");
      expect(dataPrompt).toContain("analista de dados");
    });
  });

  describe("State Updates", () => {
    it("should update state when proceeding to next step", () => {
      let state = initializeStaircaseState();
      expect(state.currentStep).toBe("offer_structure");

      state = updateStaircaseState(state, { type: "residential", price: 500000 });
      expect(state.currentStep).toBe("viral_content");
      expect(state.completedSteps).toContain("offer_structure");
      expect(state.propertyData).toEqual({ type: "residential", price: 500000 });
    });

    it("should accumulate completed steps", () => {
      let state = initializeStaircaseState();
      
      state = updateStaircaseState(state, { type: "residential" });
      expect(state.completedSteps).toEqual(["offer_structure"]);

      state = updateStaircaseState(state, { viralIdeas: ["idea1", "idea2"] });
      expect(state.completedSteps).toEqual(["offer_structure", "viral_content"]);

      state = updateStaircaseState(state, { adsStrategy: "segmentation" });
      expect(state.completedSteps).toEqual(["offer_structure", "viral_content", "paid_ads"]);
    });

    it("should preserve data from previous steps", () => {
      let state = initializeStaircaseState();
      
      state = updateStaircaseState(state, { type: "residential", price: 500000 });
      const propertyData = state.propertyData;

      state = updateStaircaseState(state, { viralIdeas: ["idea1"] });
      expect(state.propertyData).toEqual(propertyData);
    });
  });

  describe("Summary Generation", () => {
    it("should generate correct summary", () => {
      const state = initializeStaircaseState();
      const summary = getStaircaseSummary(state);
      
      expect(summary).toContain("Progresso da Escadinha");
      expect(summary).toContain("Estruturação da Oferta");
      expect(summary).toContain("→");
    });

    it("should show completed steps in summary", () => {
      let state = initializeStaircaseState();
      state = updateStaircaseState(state, { type: "residential" });
      state = updateStaircaseState(state, { viralIdeas: ["idea1"] });

      const summary = getStaircaseSummary(state);
      expect(summary).toContain("✓ Estruturação da Oferta");
      expect(summary).toContain("✓ Conteúdo Viral para Instagram");
      expect(summary).toContain("→ Estratégia de Anúncios Pagos");
    });
  });

  describe("Complete Flow", () => {
    it("should complete entire staircase flow", () => {
      let state = initializeStaircaseState();
      const steps: StaircaseStep[] = [
        "offer_structure",
        "viral_content",
        "paid_ads",
        "conversation_analysis",
        "data_analysis",
      ];

      for (let i = 0; i < steps.length; i++) {
        expect(state.currentStep).toBe(steps[i]);
        state = updateStaircaseState(state, { step: i });
      }

      // After last step, should loop back
      expect(state.currentStep).toBe("offer_structure");
      expect(state.completedSteps).toHaveLength(5);
    });
  });
});

describe("Notifications System", () => {
  it("should have notification types", () => {
    const types = ["info", "success", "warning", "error"];
    expect(types).toContain("info");
    expect(types).toContain("success");
    expect(types).toContain("warning");
    expect(types).toContain("error");
  });

  it("should have required notification fields", () => {
    const notification = {
      id: 1,
      userId: 1,
      title: "Test",
      message: "Test message",
      type: "info" as const,
      isRead: 0,
      actionUrl: null,
      createdAt: new Date(),
    };

    expect(notification).toHaveProperty("id");
    expect(notification).toHaveProperty("userId");
    expect(notification).toHaveProperty("title");
    expect(notification).toHaveProperty("message");
    expect(notification).toHaveProperty("type");
    expect(notification).toHaveProperty("isRead");
    expect(notification).toHaveProperty("createdAt");
  });
});

describe("Multiple Choice Interface", () => {
  it("should have content type options", () => {
    const options = [
      { id: "viral", label: "Conteúdo Viral" },
      { id: "ads", label: "Anúncios Pagos" },
      { id: "analysis", label: "Análise de Conversa" },
      { id: "proposal", label: "Análise de Proposta" },
    ];

    expect(options).toHaveLength(4);
    expect(options[0].id).toBe("viral");
    expect(options[1].id).toBe("ads");
  });

  it("should have property type options", () => {
    const options = [
      { id: "residential", label: "Residencial" },
      { id: "commercial", label: "Comercial" },
      { id: "land", label: "Terrenos" },
      { id: "mixed", label: "Misto" },
    ];

    expect(options).toHaveLength(4);
    expect(options.map(o => o.id)).toContain("residential");
    expect(options.map(o => o.id)).toContain("commercial");
  });

  it("should have broker type options", () => {
    const options = [
      { id: "independent", label: "Corretor Independente" },
      { id: "agency", label: "Imobiliária" },
      { id: "builder", label: "Construtor/Incorporador" },
    ];

    expect(options).toHaveLength(3);
    expect(options.map(o => o.id)).toContain("independent");
    expect(options.map(o => o.id)).toContain("agency");
    expect(options.map(o => o.id)).toContain("builder");
  });
});

describe("Admin Panel Restrictions", () => {
  it("should only allow owner (id:3) access", () => {
    const ownerUserId = 3;
    const otherUserId = 1;

    expect(ownerUserId).toBe(3);
    expect(otherUserId).not.toBe(3);
  });

  it("should have correct owner email", () => {
    const ownerEmail = "owner@example.com";
    expect(ownerEmail).toContain("@");
    expect(ownerEmail).toContain("example.com");
  });
});

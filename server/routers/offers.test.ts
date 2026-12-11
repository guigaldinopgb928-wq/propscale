import { describe, it, expect, beforeAll, vi } from "vitest";
import { generatePropertyOffer, type PropertyData } from "../services/offerGeneration";

// Mock the LLM
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: JSON.stringify({
            title: "Apartamento Luxuoso no Centro",
            professionalDescription:
              "Apartamento moderno com acabamento premium, localizado em bairro nobre. Perfeito para quem busca qualidade de vida.",
            sellingStrategy:
              "Focar em executivos e famílias de alto poder aquisitivo. Destacar localização e acabamento.",
            keyDifferentials: [
              "Localização privilegiada",
              "Acabamento premium",
              "Segurança 24h",
            ],
            recommendedPrice: 550000,
            priceJustification:
              "Preço competitivo considerando a localização e acabamento.",
            callToAction: "Agende sua visita hoje mesmo!",
            targetAudience:
              "Executivos e famílias de alto poder aquisitivo buscando qualidade.",
            marketAnalysis:
              "Mercado aquecido para imóveis de luxo nesta região.",
            nextSteps: [
              "Agendar visita",
              "Preparar documentação",
              "Negociar preço",
            ],
          }),
        },
      },
    ],
  })),
}));

describe("Offer Generation Service", () => {
  const mockPropertyData: PropertyData = {
    type: "residential",
    price: 500000,
    location: "Rua das Flores, 123 - São Paulo, SP",
    bedrooms: 3,
    bathrooms: 2,
    area: 150,
    description: "Apartamento moderno com acabamento premium",
    features: ["Piscina", "Garagem", "Segurança 24h"],
  };

  describe("generatePropertyOffer", () => {
    it("should generate a complete offer with all required fields", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(offer).toHaveProperty("title");
      expect(offer).toHaveProperty("professionalDescription");
      expect(offer).toHaveProperty("sellingStrategy");
      expect(offer).toHaveProperty("keyDifferentials");
      expect(offer).toHaveProperty("recommendedPrice");
      expect(offer).toHaveProperty("priceJustification");
      expect(offer).toHaveProperty("callToAction");
      expect(offer).toHaveProperty("targetAudience");
      expect(offer).toHaveProperty("marketAnalysis");
      expect(offer).toHaveProperty("nextSteps");
    });

    it("should have valid data types in offer", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(typeof offer.title).toBe("string");
      expect(typeof offer.professionalDescription).toBe("string");
      expect(typeof offer.sellingStrategy).toBe("string");
      expect(Array.isArray(offer.keyDifferentials)).toBe(true);
      expect(typeof offer.recommendedPrice).toBe("number");
      expect(typeof offer.priceJustification).toBe("string");
      expect(typeof offer.callToAction).toBe("string");
      expect(typeof offer.targetAudience).toBe("string");
      expect(typeof offer.marketAnalysis).toBe("string");
      expect(Array.isArray(offer.nextSteps)).toBe(true);
    });

    it("should include key differentials", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(offer.keyDifferentials.length).toBeGreaterThan(0);
      expect(offer.keyDifferentials.length).toBeLessThanOrEqual(5);
      offer.keyDifferentials.forEach((diff) => {
        expect(typeof diff).toBe("string");
        expect(diff.length).toBeGreaterThan(0);
      });
    });

    it("should include next steps", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(offer.nextSteps.length).toBeGreaterThanOrEqual(3);
      expect(offer.nextSteps.length).toBeLessThanOrEqual(4);
      offer.nextSteps.forEach((step) => {
        expect(typeof step).toBe("string");
        expect(step.length).toBeGreaterThan(0);
      });
    });

    it("should generate offer for different property types", async () => {
      const types: Array<"residential" | "commercial" | "land" | "mixed"> = [
        "residential",
        "commercial",
        "land",
        "mixed",
      ];

      for (const type of types) {
        const data = { ...mockPropertyData, type };
        const offer = await generatePropertyOffer(data);
        expect(offer.title).toBeDefined();
        expect(offer.title.length).toBeGreaterThan(0);
      }
    });

    it("should handle properties with minimal data", async () => {
      const minimalData: PropertyData = {
        type: "residential",
        price: 300000,
        location: "São Paulo, SP",
        features: [],
      };

      const offer = await generatePropertyOffer(minimalData);
      expect(offer).toHaveProperty("title");
      expect(offer).toHaveProperty("professionalDescription");
    });

    it("should include call to action", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(offer.callToAction).toBeDefined();
      expect(offer.callToAction.length).toBeGreaterThan(0);
      // CTA should be persuasive and action-oriented
      expect(
        offer.callToAction.toLowerCase().includes("agende") ||
          offer.callToAction.toLowerCase().includes("visite") ||
          offer.callToAction.toLowerCase().includes("contato")
      ).toBe(true);
    });

    it("should provide market analysis", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      expect(offer.marketAnalysis).toBeDefined();
      expect(offer.marketAnalysis.length).toBeGreaterThan(0);
    });

    it("should recommend reasonable price", async () => {
      const offer = await generatePropertyOffer(mockPropertyData);

      // Price should be within reasonable range (±50% of input price)
      const minPrice = mockPropertyData.price * 0.5;
      const maxPrice = mockPropertyData.price * 1.5;
      expect(offer.recommendedPrice).toBeGreaterThanOrEqual(minPrice);
      expect(offer.recommendedPrice).toBeLessThanOrEqual(maxPrice);
    });
  });

  describe("Property Data Validation", () => {
    it("should handle properties with all features", async () => {
      const fullData: PropertyData = {
        type: "residential",
        price: 750000,
        location: "Av. Paulista, 1000 - São Paulo, SP",
        bedrooms: 4,
        bathrooms: 3,
        area: 250,
        description: "Cobertura duplex com vista para a cidade",
        features: [
          "Piscina",
          "Garagem",
          "Jardim",
          "Ar condicionado",
          "Segurança 24h",
        ],
        imageUrl: "https://example.com/property.jpg",
      };

      const offer = await generatePropertyOffer(fullData);
      expect(offer.title).toBeDefined();
      expect(offer.professionalDescription).toBeDefined();
    });

    it("should generate offers for different property types", async () => {
      const property1: PropertyData = {
        type: "residential",
        price: 300000,
        location: "Bairro A",
        features: [],
      };

      const property2: PropertyData = {
        type: "commercial",
        price: 800000,
        location: "Centro",
        features: ["Estacionamento", "Segurança"],
      };

      const offer1 = await generatePropertyOffer(property1);
      const offer2 = await generatePropertyOffer(property2);

      // Both offers should have required fields
      expect(offer1.title).toBeDefined();
      expect(offer2.title).toBeDefined();
      expect(offer1.recommendedPrice).toBeGreaterThan(0);
      expect(offer2.recommendedPrice).toBeGreaterThan(0);
    });
  });
});

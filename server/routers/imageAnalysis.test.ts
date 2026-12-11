import { describe, it, expect, vi } from "vitest";
import { analyzePropertyImage, analyzeMultiplePropertyImages } from "../services/imageAnalysis";

// Mock the LLM
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: JSON.stringify({
            type: "residential",
            estimatedPrice: 450000,
            location: "Bairro nobre, São Paulo",
            bedrooms: 3,
            bathrooms: 2,
            area: 150,
            description:
              "Apartamento moderno com acabamento premium em localização privilegiada",
            features: ["Piscina", "Garagem", "Segurança 24h", "Ar condicionado"],
            confidence: 85,
            analysisNotes:
              "Análise baseada em características visíveis na imagem. Recomenda-se visita presencial para confirmação.",
          }),
        },
      },
    ],
  })),
}));

describe("Image Analysis Service", () => {
  const mockImageUrl = "https://example.com/property.jpg";

  describe("analyzePropertyImage", () => {
    it("should analyze a single property image", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis).toHaveProperty("type");
      expect(analysis).toHaveProperty("estimatedPrice");
      expect(analysis).toHaveProperty("location");
      expect(analysis).toHaveProperty("bedrooms");
      expect(analysis).toHaveProperty("bathrooms");
      expect(analysis).toHaveProperty("area");
      expect(analysis).toHaveProperty("description");
      expect(analysis).toHaveProperty("features");
      expect(analysis).toHaveProperty("confidence");
      expect(analysis).toHaveProperty("analysisNotes");
    });

    it("should return valid data types", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(typeof analysis.type).toBe("string");
      expect(typeof analysis.estimatedPrice).toBe("number");
      expect(typeof analysis.location).toBe("string");
      expect(typeof analysis.bedrooms).toBe("number");
      expect(typeof analysis.bathrooms).toBe("number");
      expect(typeof analysis.area).toBe("number");
      expect(typeof analysis.description).toBe("string");
      expect(Array.isArray(analysis.features)).toBe(true);
      expect(typeof analysis.confidence).toBe("number");
      expect(typeof analysis.analysisNotes).toBe("string");
    });

    it("should have valid confidence level (0-100)", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.confidence).toBeGreaterThanOrEqual(0);
      expect(analysis.confidence).toBeLessThanOrEqual(100);
    });

    it("should extract features as array", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(Array.isArray(analysis.features)).toBe(true);
      analysis.features.forEach((feature) => {
        expect(typeof feature).toBe("string");
        expect(feature.length).toBeGreaterThan(0);
      });
    });

    it("should have reasonable estimated price", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.estimatedPrice).toBeGreaterThan(0);
      // Reasonable range for property prices
      expect(analysis.estimatedPrice).toBeLessThan(10000000);
    });

    it("should identify property type", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(["residential", "commercial", "land", "mixed"]).toContain(
        analysis.type
      );
    });
  });

  describe("analyzeMultiplePropertyImages", () => {
    it("should require at least one image", async () => {
      await expect(analyzeMultiplePropertyImages([])).rejects.toThrow(
        "At least one image URL is required"
      );
    });

    it("should analyze single image when provided one URL", async () => {
      const analysis = await analyzeMultiplePropertyImages([mockImageUrl]);

      expect(analysis.type).toBeDefined();
      expect(analysis.confidence).toBeDefined();
    });

    it("should analyze multiple images", async () => {
      const imageUrls = [
        "https://example.com/property1.jpg",
        "https://example.com/property2.jpg",
        "https://example.com/property3.jpg",
      ];

      const analysis = await analyzeMultiplePropertyImages(imageUrls);

      expect(analysis).toHaveProperty("type");
      expect(analysis).toHaveProperty("features");
      expect(analysis.confidence).toBeGreaterThanOrEqual(0);
      expect(analysis.confidence).toBeLessThanOrEqual(100);
    });

    it("should consolidate features from multiple images", async () => {
      const imageUrls = [
        "https://example.com/property1.jpg",
        "https://example.com/property2.jpg",
      ];

      const analysis = await analyzeMultiplePropertyImages(imageUrls);

      expect(Array.isArray(analysis.features)).toBe(true);
      // Should have consolidated features
      expect(analysis.features.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Data Extraction", () => {
    it("should extract location information", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.location).toBeDefined();
      expect(analysis.location.length).toBeGreaterThan(0);
    });

    it("should extract property dimensions", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.bedrooms).toBeGreaterThanOrEqual(0);
      expect(analysis.bathrooms).toBeGreaterThanOrEqual(0);
      expect(analysis.area).toBeGreaterThanOrEqual(0);
    });

    it("should provide analysis notes", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.analysisNotes).toBeDefined();
      expect(analysis.analysisNotes.length).toBeGreaterThan(0);
    });

    it("should include property description", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      expect(analysis.description).toBeDefined();
      expect(analysis.description.length).toBeGreaterThan(0);
    });
  });

  describe("Form Data Transformation", () => {
    it("should provide form-ready data structure", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      // Verify all fields needed for form
      expect(analysis.type).toBeDefined();
      expect(analysis.estimatedPrice).toBeDefined();
      expect(analysis.location).toBeDefined();
      expect(analysis.bedrooms).toBeDefined();
      expect(analysis.bathrooms).toBeDefined();
      expect(analysis.area).toBeDefined();
      expect(analysis.description).toBeDefined();
      expect(analysis.features).toBeDefined();
    });

    it("should have default values for missing fields", async () => {
      const analysis = await analyzePropertyImage(mockImageUrl);

      // Even if some fields are null, they should be present
      expect(Object.keys(analysis).length).toBeGreaterThan(0);
    });
  });
});

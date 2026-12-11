import { describe, it, expect, vi, beforeEach } from "vitest";
import { aiRouter } from "./ai";
import { invokeLLM } from "../_core/llm";

// Mock the LLM function
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("AI Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("generateViralContent", () => {
    it("should generate viral content with all required fields", async () => {
      // Mock LLM response
      const mockResponse = {
        choices: [
          {
            message: {
              content: JSON.stringify({
                narrativas: [
                  "Narrativa 1: A Joia Escondida",
                  "Narrativa 2: Do Sonho à Realidade",
                  "Narrativa 3: Investimento Inteligente",
                ],
                titulos: [
                  "Você NÃO vai acreditar no que tem DENTRO dessa casa",
                  "Casa de LUXO por MENOS que você imagina",
                  "Meu NOVO lar é PERFEITO (vem ver)",
                ],
                estruturaVideo:
                  "[0-3s] GANCHO: Espera aí... você viu essa casa?",
                informacoesCriativas:
                  "Essa casa não é só um imóvel, é um ESTILO DE VIDA",
                estrategiaPostagem: {
                  melhorHorario: "19:00 - 21:00",
                  hashtags: [
                    "#ImóvelDeSonho",
                    "#CasaDeLuxo",
                    "#InvestimentoImobiliário",
                  ],
                  dicas: "Poste também no TikTok para atingir público mais jovem",
                },
              }),
            },
          },
        ],
      };

      vi.mocked(invokeLLM).mockResolvedValueOnce(mockResponse);

      // Create caller for the procedure
      const caller = aiRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      // Call the procedure
      const result = await caller.generateViralContent({
        contentType: "venda",
        state: "SP",
        city: "São Paulo",
        attractions: "Próximo ao parque",
        propertyStandard: "luxo",
        value: "R$ 850.000",
        clientOrigin: "mesma-cidade",
        clientNeeds: "Família grande",
        contentGoal: "anuncio",
        hasSite: true,
        postingPlatforms: "combinado",
      });

      // Verify response structure
      expect(result).toHaveProperty("narrativas");
      expect(result).toHaveProperty("titulos");
      expect(result).toHaveProperty("estruturaVideo");
      expect(result).toHaveProperty("informacoesCriativas");
      expect(result).toHaveProperty("estrategiaPostagem");

      // Verify arrays
      expect(Array.isArray(result.narrativas)).toBe(true);
      expect(result.narrativas.length).toBeGreaterThan(0);
      expect(Array.isArray(result.titulos)).toBe(true);
      expect(result.titulos.length).toBeGreaterThan(0);

      // Verify strategy object
      expect(result.estrategiaPostagem).toHaveProperty("melhorHorario");
      expect(result.estrategiaPostagem).toHaveProperty("hashtags");
      expect(result.estrategiaPostagem).toHaveProperty("dicas");
    });

    it("should handle LLM errors gracefully", async () => {
      vi.mocked(invokeLLM).mockRejectedValueOnce(
        new Error("LLM API error")
      );

      const caller = aiRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      // Should throw error
      await expect(
        caller.generateViralContent({
          contentType: "venda",
          state: "SP",
          city: "São Paulo",
          attractions: "Próximo ao parque",
          propertyStandard: "luxo",
          clientOrigin: "mesma-cidade",
          clientNeeds: "Família grande",
          contentGoal: "anuncio",
          hasSite: true,
          postingPlatforms: "combinado",
        })
      ).rejects.toThrow();
    });

    it("should validate input schema", async () => {
      const caller = aiRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      // Should throw validation error for invalid contentType
      await expect(
        caller.generateViralContent({
          contentType: "invalid" as any,
          state: "SP",
          city: "São Paulo",
          attractions: "Próximo ao parque",
          propertyStandard: "luxo",
          clientOrigin: "mesma-cidade",
          clientNeeds: "Família grande",
          contentGoal: "anuncio",
          hasSite: true,
          postingPlatforms: "combinado",
        })
      ).rejects.toThrow();
    });
  });

  describe("analyzeConversation", () => {
    it("should analyze conversation and return insights", async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content:
                "Análise: A conversa foi produtiva com bom engajamento do cliente.",
            },
          },
        ],
      };

      vi.mocked(invokeLLM).mockResolvedValueOnce(mockResponse);

      const caller = aiRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const result = await caller.analyzeConversation({
        howClientArrived: "indicacao",
        conversationText: "Cliente perguntou sobre a localização da propriedade",
        isAudio: false,
      });

      expect(result).toHaveProperty("analysis");
      expect(result).toHaveProperty("timestamp");
      expect(typeof result.analysis).toBe("string");
      expect(result.analysis.length).toBeGreaterThan(0);
    });
  });

  describe("generateKillerOffer", () => {
    it("should generate killer offer with property details", async () => {
      const mockResponse = {
        choices: [
          {
            message: {
              content:
                "Oferta: Casa com 4 quartos, piscina e localização privilegiada.",
            },
          },
        ],
      };

      vi.mocked(invokeLLM).mockResolvedValueOnce(mockResponse);

      const caller = aiRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const result = await caller.generateKillerOffer({
        propertyDetails: "Casa com 4 quartos",
        propertyStandard: "luxo",
        clientAge: "35-45",
        clientGender: "masculino",
        clientStandard: "alto",
        propertyStrengths: "Localização, piscina",
        propertyWeaknesses: "Precisa de reforma",
      });

      expect(result).toHaveProperty("offer");
      expect(result).toHaveProperty("timestamp");
      expect(typeof result.offer).toBe("string");
    });
  });
});

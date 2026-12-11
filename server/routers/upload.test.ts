import { describe, it, expect, vi, beforeEach } from "vitest";
import { uploadRouter } from "./upload";
import { storagePut } from "../storage";
import { invokeLLM } from "../_core/llm";

// Mock storage and LLM
vi.mock("../storage", () => ({
  storagePut: vi.fn(),
}));

vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn(),
}));

describe("Upload Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("analyzePropertyImage", () => {
    it("should upload and analyze property image", async () => {
      // Mock storage upload
      vi.mocked(storagePut).mockResolvedValueOnce({
        key: "property-images/test-image.jpg",
        url: "https://storage.example.com/property-images/test-image.jpg",
      });

      // Mock LLM response
      vi.mocked(invokeLLM).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content:
                "Análise: Propriedade em bom estado com potencial de mercado alto. Pontos fortes: localização, iluminação natural. Pontos fracos: pintura desgastada.",
            },
          },
        ],
      } as any);

      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      // Create a simple base64 image (1x1 pixel PNG)
      const base64Image =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      const result = await caller.analyzePropertyImage({
        fileName: "property.png",
        fileData: base64Image,
        mimeType: "image/png",
        propertyContext: "luxury apartment in São Paulo",
      });

      // Verify storage was called
      expect(storagePut).toHaveBeenCalled();
      const storageCall = vi.mocked(storagePut).mock.calls[0];
      expect(storageCall[0]).toContain("property-images");
      expect(storageCall[2]).toBe("image/png");

      // Verify LLM was called with image URL
      expect(invokeLLM).toHaveBeenCalled();
      const llmCall = vi.mocked(invokeLLM).mock.calls[0][0];
      expect(llmCall.messages[1].content).toContainEqual(
        expect.objectContaining({
          type: "image_url",
        })
      );

      // Verify response
      expect(result).toHaveProperty("imageUrl");
      expect(result).toHaveProperty("imageKey");
      expect(result).toHaveProperty("analysis");
      expect(result).toHaveProperty("timestamp");
      expect(result.analysis).toContain("Análise");
    });

    it("should validate image mime type", async () => {
      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      // Should throw validation error for invalid mime type
      await expect(
        caller.analyzePropertyImage({
          fileName: "document.pdf",
          fileData: "base64data",
          mimeType: "application/pdf" as any,
        })
      ).rejects.toThrow();
    });

    it("should handle LLM errors gracefully", async () => {
      vi.mocked(storagePut).mockResolvedValueOnce({
        key: "property-images/test-image.jpg",
        url: "https://storage.example.com/property-images/test-image.jpg",
      });

      vi.mocked(invokeLLM).mockRejectedValueOnce(new Error("LLM API error"));

      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const base64Image =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      await expect(
        caller.analyzePropertyImage({
          fileName: "property.png",
          fileData: base64Image,
          mimeType: "image/png",
        })
      ).rejects.toThrow("LLM API error");
    });
  });

  describe("analyzeWhatsAppScreenshot", () => {
    it("should upload and analyze WhatsApp screenshot", async () => {
      vi.mocked(storagePut).mockResolvedValueOnce({
        key: "whatsapp-screenshots/test-screenshot.jpg",
        url: "https://storage.example.com/whatsapp-screenshots/test-screenshot.jpg",
      });

      vi.mocked(invokeLLM).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content:
                "Análise: Conversa produtiva com bom engajamento. Pontos fortes: resposta rápida, informações claras. Pontos fracos: falta de call-to-action.",
            },
          },
        ],
      } as any);

      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const base64Image =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      const result = await caller.analyzeWhatsAppScreenshot({
        fileName: "screenshot.png",
        fileData: base64Image,
        mimeType: "image/png",
      });

      // Verify storage path is for whatsapp
      const storageCall = vi.mocked(storagePut).mock.calls[0];
      expect(storageCall[0]).toContain("whatsapp-screenshots");

      // Verify response
      expect(result).toHaveProperty("screenshotUrl");
      expect(result).toHaveProperty("screenshotKey");
      expect(result).toHaveProperty("analysis");
      expect(result.analysis).toContain("Análise");
    });
  });

  describe("analyzeBatchImages", () => {
    it("should upload multiple images in batch", async () => {
      vi.mocked(storagePut)
        .mockResolvedValueOnce({
          key: "property-images/image1.jpg",
          url: "https://storage.example.com/property-images/image1.jpg",
        })
        .mockResolvedValueOnce({
          key: "whatsapp-screenshots/screenshot1.jpg",
          url: "https://storage.example.com/whatsapp-screenshots/screenshot1.jpg",
        });

      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const base64Image =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      const result = await caller.analyzeBatchImages({
        images: [
          {
            fileName: "property.jpg",
            fileData: base64Image,
            mimeType: "image/jpeg",
            type: "property",
            context: "luxury apartment",
          },
          {
            fileName: "screenshot.jpg",
            fileData: base64Image,
            mimeType: "image/jpeg",
            type: "whatsapp",
          },
        ],
      });

      // Verify both uploads were called
      expect(storagePut).toHaveBeenCalledTimes(2);

      // Verify response
      expect(result).toHaveProperty("uploadedImages");
      expect(result.uploadedImages).toHaveLength(2);
      expect(result.totalUploaded).toBe(2);
      expect(result.uploadedImages[0].type).toBe("property");
      expect(result.uploadedImages[1].type).toBe("whatsapp");
    });

    it("should handle batch upload errors", async () => {
      vi.mocked(storagePut).mockRejectedValueOnce(new Error("Storage error"));

      const caller = uploadRouter.createCaller({
        user: null,
        req: {} as any,
        res: {} as any,
      });

      const base64Image =
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

      await expect(
        caller.analyzeBatchImages({
          images: [
            {
              fileName: "property.jpg",
              fileData: base64Image,
              mimeType: "image/jpeg",
              type: "property",
            },
          ],
        })
      ).rejects.toThrow("Storage error");
    });
  });
});

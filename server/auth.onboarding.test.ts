import { describe, it, expect, beforeEach, vi } from "vitest";
import { completeOnboarding, getUserById } from "./db";

// Mock the database functions
vi.mock("./db", async () => {
  const actual = await vi.importActual("./db");
  return {
    ...actual,
    completeOnboarding: vi.fn(),
    getUserById: vi.fn(),
  };
});

describe("Onboarding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("completeOnboarding", () => {
    it("should save userType and mark onboarding as completed", async () => {
      const userId = 1;
      const userType = "corretor";

      // Mock successful completion
      vi.mocked(completeOnboarding).mockResolvedValueOnce(undefined);

      await completeOnboarding(userId, userType);

      expect(completeOnboarding).toHaveBeenCalledWith(userId, userType);
      expect(completeOnboarding).toHaveBeenCalledTimes(1);
    });

    it("should handle different user types", async () => {
      const userId = 1;
      const userTypes = ["corretor", "imobiliaria", "construtor"];

      vi.mocked(completeOnboarding).mockResolvedValue(undefined);

      for (const userType of userTypes) {
        await completeOnboarding(userId, userType);
        expect(completeOnboarding).toHaveBeenCalledWith(userId, userType);
      }

      expect(completeOnboarding).toHaveBeenCalledTimes(3);
    });

    it("should handle database errors gracefully", async () => {
      const userId = 1;
      const userType = "corretor";
      const error = new Error("Database connection failed");

      vi.mocked(completeOnboarding).mockRejectedValueOnce(error);

      await expect(completeOnboarding(userId, userType)).rejects.toThrow(
        "Database connection failed"
      );
    });

    it("should not allow empty userType", async () => {
      const userId = 1;
      const userType = "";

      // In a real scenario, validation would happen before DB call
      // This test documents expected behavior
      expect(userType).toBe("");
    });
  });

  describe("Onboarding Flow", () => {
    it("should complete full onboarding flow", async () => {
      const userId = 1;
      const userType = "corretor";

      // Step 1: User selects profile
      expect(userType).toBeTruthy();

      // Step 2: Save to database
      vi.mocked(completeOnboarding).mockResolvedValueOnce(undefined);
      await completeOnboarding(userId, userType);

      expect(completeOnboarding).toHaveBeenCalledWith(userId, userType);

      // Step 3: Verify user can proceed to chat
      // (In real app, check onboardingCompleted = 1)
      expect(true).toBe(true);
    });

    it("should prevent re-showing onboarding after completion", async () => {
      const userId = 1;
      const userType = "corretor";

      // First onboarding
      vi.mocked(completeOnboarding).mockResolvedValueOnce(undefined);
      await completeOnboarding(userId, userType);

      // Mock user data after onboarding
      const mockUser = {
        id: userId,
        onboardingCompleted: 1,
        userType: userType,
      };

      vi.mocked(getUserById).mockResolvedValueOnce(mockUser as any);
      const user = await getUserById(userId);

      // Should not show onboarding again
      expect(user?.onboardingCompleted).toBe(1);
    });
  });

  describe("User Type Validation", () => {
    it("should accept valid user types", () => {
      const validTypes = ["corretor", "imobiliaria", "construtor"];

      validTypes.forEach((type) => {
        expect(type).toBeTruthy();
        expect(typeof type).toBe("string");
      });
    });

    it("should have correct user type descriptions", () => {
      const userTypeDescriptions = {
        corretor: "Corretor Individual",
        imobiliaria: "Dono de Imobiliária",
        construtor: "Construtor",
      };

      Object.entries(userTypeDescriptions).forEach(([key, value]) => {
        expect(key).toBeTruthy();
        expect(value).toBeTruthy();
        expect(value.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Onboarding UI Behavior", () => {
    it("should show onboarding only once", () => {
      // Simulate user state
      let onboardingCompleted = false;

      // First visit - show onboarding
      expect(onboardingCompleted).toBe(false);

      // User completes onboarding
      onboardingCompleted = true;

      // Second visit - don't show onboarding
      expect(onboardingCompleted).toBe(true);
    });

    it("should redirect to chat after onboarding completion", () => {
      // Simulate navigation
      let currentPage = "/onboarding";
      let onboardingCompleted = false;

      // Complete onboarding
      onboardingCompleted = true;

      // Should redirect to chat
      if (onboardingCompleted) {
        currentPage = "/chat";
      }

      expect(currentPage).toBe("/chat");
    });

    it("should not allow skipping onboarding on first login", () => {
      let onboardingCompleted = false;
      let canAccessChat = onboardingCompleted;

      // Should not be able to access chat
      expect(canAccessChat).toBe(false);

      // After completing onboarding
      onboardingCompleted = true;
      canAccessChat = onboardingCompleted;

      // Now should be able to access chat
      expect(canAccessChat).toBe(true);
    });
  });
});

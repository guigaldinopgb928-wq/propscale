import { Onboarding } from "@/components/Onboarding";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function OnboardingPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const completeOnboardingMutation = trpc.auth.completeOnboarding.useMutation({
    onSuccess: () => {
      // Redirect to chat after successful onboarding
      navigate("/chat");
    },
    onError: (error) => {
      console.error("Failed to complete onboarding:", error);
      setIsSubmitting(false);
    },
  });

  useEffect(() => {
    // Only redirect if not authenticated
    if (!loading && (!isAuthenticated || !user)) {
      navigate("/auth");
    }
    // Don't auto-redirect if onboarding is completed
    // User must click "Continuar" button to proceed
  }, [loading, isAuthenticated, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const handleOnboardingComplete = async (userType: string) => {
    setIsSubmitting(true);
    try {
      await completeOnboardingMutation.mutateAsync({ userType });
    } catch (error) {
      console.error("Error during onboarding:", error);
      setIsSubmitting(false);
    }
  };

  return (
    <Onboarding 
      onComplete={handleOnboardingComplete} 
      userName={user?.name ?? undefined}
      isLoading={isSubmitting}
    />
  );
}

import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { SignInCard2 } from "@/components/ui/sign-in-card-2";
import { Loader2 } from "lucide-react";

export default function Auth() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    // Don't auto-redirect. Let user see the login form.
    // If already logged in and onboarding complete, show SignInCard2 anyway
    // User can navigate manually or via buttons
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-purple-900 to-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-400" />
          <p className="text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return <SignInCard2 />;
}

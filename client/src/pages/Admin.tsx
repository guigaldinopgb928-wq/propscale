import { useAuth } from "@/_core/hooks/useAuth";
import { AdminDashboard } from "@/components/AdminDashboard";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function AdminPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    // Check if user is authenticated and is owner (id:3)
    if (!loading && (!isAuthenticated || user?.id !== 3)) {
      navigate("/");
    }
  }, [loading, isAuthenticated, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  if (!isAuthenticated || user?.id !== 3) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Acesso negado. Apenas o proprietário pode acessar esta página.</div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => navigate("/")} />;
}

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { OffersHistory } from "@/components/OffersHistory";
import { OfferComparison } from "@/components/OfferComparison";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus } from "lucide-react";
import { useLocation } from "wouter";

export default function OffersHistoryPage() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [compareMode, setCompareMode] = useState(false);
  const [selectedOffers, setSelectedOffers] = useState<[number, number] | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Você precisa estar autenticado.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={() => navigate("/chat")}
            variant="ghost"
            className="mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Chat
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Histórico de Ofertas</h1>
              <p className="text-gray-600 mt-2">
                Visualize, compare e gerencie todas as ofertas geradas
              </p>
            </div>
            <Button onClick={() => navigate("/scanner")} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nova Oferta
            </Button>
          </div>
        </div>

        {/* Main Content */}
        {compareMode && selectedOffers ? (
          <Card className="p-6">
            <OfferComparison
              offerId1={selectedOffers[0]}
              offerId2={selectedOffers[1]}
              onClose={() => {
                setCompareMode(false);
                setSelectedOffers(null);
              }}
            />
          </Card>
        ) : (
          <OffersHistory />
        )}
      </div>
    </div>
  );
}

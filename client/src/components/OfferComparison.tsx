import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, X, Check } from "lucide-react";

interface OfferComparisonProps {
  offerId1: number;
  offerId2: number;
  onClose: () => void;
}

export function OfferComparison({ offerId1, offerId2, onClose }: OfferComparisonProps) {
  const [notes, setNotes] = useState("");
  const [selectedOffer, setSelectedOffer] = useState<number | null>(null);

  const comparisonQuery = trpc.offersHistory.getComparisonDetails.useQuery({
    comparisonId: 0, // Will be fetched via getComparisons first
  });

  const createComparisonMutation = trpc.offersHistory.createComparison.useMutation({
    onSuccess: () => {
      alert("Comparação salva com sucesso!");
      onClose();
    },
  });

  const offer1Query = trpc.offersHistory.getOffer.useQuery({ offerId: offerId1 });
  const offer2Query = trpc.offersHistory.getOffer.useQuery({ offerId: offerId2 });

  const isLoading = offer1Query.isLoading || offer2Query.isLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
      </div>
    );
  }

  const offer1 = offer1Query.data;
  const offer2 = offer2Query.data;

  if (!offer1 || !offer2) {
    return (
      <Card className="p-6">
        <p className="text-gray-600">Ofertas não encontradas.</p>
      </Card>
    );
  }

  const handleSaveComparison = async () => {
    try {
      await createComparisonMutation.mutateAsync({
        offerId1,
        offerId2,
        notes,
      });
    } catch (error) {
      console.error("Erro ao salvar comparação:", error);
    }
  };

  const ComparisonRow = ({ label, value1, value2 }: { label: string; value1: string | number; value2: string | number }) => (
    <div className="grid grid-cols-3 gap-4 py-3 border-b">
      <div className="font-semibold text-sm text-gray-700">{label}</div>
      <div className="text-sm text-gray-600">{value1}</div>
      <div className="text-sm text-gray-600">{value2}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Comparar Ofertas</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Comparison Table */}
      <div className="grid grid-cols-3 gap-4">
        {/* Labels Column */}
        <div className="space-y-3">
          <div className="font-semibold text-sm text-gray-700 py-3">Atributo</div>
          <ComparisonRow label="Título" value1="" value2="" />
          <ComparisonRow label="Tipo de Imóvel" value1="" value2="" />
          <ComparisonRow label="Localização" value1="" value2="" />
          <ComparisonRow label="Preço Recomendado" value1="" value2="" />
          <ComparisonRow label="Descrição" value1="" value2="" />
          <ComparisonRow label="Estratégia" value1="" value2="" />
          <ComparisonRow label="CTA" value1="" value2="" />
        </div>

        {/* Offer 1 */}
        <Card className={`p-4 ${selectedOffer === offer1.id ? "ring-2 ring-blue-500" : ""}`}>
          <div className="space-y-3">
            <div className="font-semibold text-gray-900">{offer1.title}</div>
            <div className="text-sm text-gray-600">{offer1.propertyType}</div>
            <div className="text-sm text-gray-600">{offer1.propertyLocation}</div>
            <div className="font-bold text-lg text-gray-900">
              R$ {offer1.recommendedPrice.toLocaleString("pt-BR")}
            </div>
            <div className="text-xs text-gray-600 line-clamp-2">
              {offer1.professionalDescription}
            </div>
            <div className="text-xs text-gray-600 line-clamp-2">{offer1.sellingStrategy}</div>
            <div className="text-xs text-gray-600 line-clamp-2">{offer1.callToAction}</div>
            <Button
              variant={selectedOffer === offer1.id ? "default" : "outline"}
              className="w-full mt-2"
              onClick={() => setSelectedOffer(selectedOffer === offer1.id ? null : offer1.id)}
            >
              {selectedOffer === offer1.id ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Selecionada
                </>
              ) : (
                "Selecionar"
              )}
            </Button>
          </div>
        </Card>

        {/* Offer 2 */}
        <Card className={`p-4 ${selectedOffer === offer2.id ? "ring-2 ring-blue-500" : ""}`}>
          <div className="space-y-3">
            <div className="font-semibold text-gray-900">{offer2.title}</div>
            <div className="text-sm text-gray-600">{offer2.propertyType}</div>
            <div className="text-sm text-gray-600">{offer2.propertyLocation}</div>
            <div className="font-bold text-lg text-gray-900">
              R$ {offer2.recommendedPrice.toLocaleString("pt-BR")}
            </div>
            <div className="text-xs text-gray-600 line-clamp-2">
              {offer2.professionalDescription}
            </div>
            <div className="text-xs text-gray-600 line-clamp-2">{offer2.sellingStrategy}</div>
            <div className="text-xs text-gray-600 line-clamp-2">{offer2.callToAction}</div>
            <Button
              variant={selectedOffer === offer2.id ? "default" : "outline"}
              className="w-full mt-2"
              onClick={() => setSelectedOffer(selectedOffer === offer2.id ? null : offer2.id)}
            >
              {selectedOffer === offer2.id ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Selecionada
                </>
              ) : (
                "Selecionar"
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* Detailed Comparison */}
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Detalhes Completos</h3>

        <div className="grid grid-cols-2 gap-6">
          {/* Offer 1 Details */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Descrição Profissional</h4>
              <p className="text-sm text-gray-700">{offer1.professionalDescription}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Estratégia de Venda</h4>
              <p className="text-sm text-gray-700">{offer1.sellingStrategy}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Justificativa de Preço</h4>
              <p className="text-sm text-gray-700">{offer1.priceJustification}</p>
            </div>
          </div>

          {/* Offer 2 Details */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Descrição Profissional</h4>
              <p className="text-sm text-gray-700">{offer2.professionalDescription}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Estratégia de Venda</h4>
              <p className="text-sm text-gray-700">{offer2.sellingStrategy}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-900 mb-2">Justificativa de Preço</h4>
              <p className="text-sm text-gray-700">{offer2.priceJustification}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">Notas da Comparação</label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Adicione suas observações sobre esta comparação..."
          className="min-h-24"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={handleSaveComparison}
          disabled={createComparisonMutation.isPending}
          className="flex-1"
        >
          {createComparisonMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Comparação"
          )}
        </Button>
        <Button variant="outline" onClick={onClose} className="flex-1">
          Cancelar
        </Button>
      </div>
    </div>
  );
}

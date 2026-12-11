import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Trash2, Archive, Eye, MoreVertical, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export function OffersHistory() {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState<number | null>(null);

  const { data, isLoading, refetch } = trpc.offersHistory.getOffers.useQuery({
    limit,
    offset,
  });

  const deleteOfferMutation = trpc.offersHistory.deleteOffer.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const archiveOfferMutation = trpc.offersHistory.archiveOffer.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const statisticsQuery = trpc.offersHistory.getStatistics.useQuery();

  const handleDelete = (offerId: number) => {
    if (confirm("Tem certeza que deseja deletar esta oferta?")) {
      deleteOfferMutation.mutate({ offerId });
    }
  };

  const handleArchive = (offerId: number) => {
    archiveOfferMutation.mutate({ offerId });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
      </div>
    );
  }

  const offers = data?.offers || [];
  const total = data?.total || 0;
  const stats = statisticsQuery.data;

  return (
    <div className="space-y-6">
      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="text-sm text-gray-600">Total de Ofertas</div>
            <div className="text-2xl font-bold text-gray-900">{stats.totalOffers}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Visualizações</div>
            <div className="text-2xl font-bold text-gray-900">{stats.totalViews}</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Preço Médio</div>
            <div className="text-2xl font-bold text-gray-900">
              R$ {stats.averagePrice.toLocaleString("pt-BR")}
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-gray-600">Tipos de Imóvel</div>
            <div className="text-2xl font-bold text-gray-900">
              {Object.keys(stats.propertyTypeDistribution).length}
            </div>
          </Card>
        </div>
      )}

      {/* Offers List */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900">Minhas Ofertas</h2>

        {offers.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-600">Nenhuma oferta gerada ainda.</p>
            <p className="text-sm text-gray-500 mt-2">
              Comece escaneando um imóvel para gerar sua primeira oferta.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {offers.map((offer) => (
              <Card
                key={offer.id}
                className="p-4 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedOffer(selectedOffer === offer.id ? null : offer.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{offer.title}</h3>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                        {offer.propertyType}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{offer.propertyLocation}</p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <span>R$ {offer.recommendedPrice.toLocaleString("pt-BR")}</span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {offer.viewCount} visualizações
                      </span>
                      {offer.analysisConfidence && (
                        <span className="flex items-center gap-1">
                          Confiança: {offer.analysisConfidence}%
                        </span>
                      )}
                      <span className="text-xs">
                        {formatDistanceToNow(new Date(offer.createdAt), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleArchive(offer.id);
                      }}
                      disabled={archiveOfferMutation.isPending}
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(offer.id);
                      }}
                      disabled={deleteOfferMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedOffer === offer.id && (
                  <div className="mt-4 pt-4 border-t space-y-3">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 mb-1">
                        Descrição Profissional
                      </h4>
                      <p className="text-sm text-gray-700">{offer.professionalDescription}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 mb-1">
                        Estratégia de Venda
                      </h4>
                      <p className="text-sm text-gray-700">{offer.sellingStrategy}</p>
                    </div>

                    {offer.keyDifferentials && (
                      <div>
                        <h4 className="font-semibold text-sm text-gray-900 mb-1">
                          Diferenciais
                        </h4>
                        <div className="text-sm text-gray-700">
                          {JSON.parse(offer.keyDifferentials).map(
                            (diff: string, idx: number) => (
                              <div key={idx} className="flex items-start gap-2">
                                <span className="text-blue-600 mt-1">•</span>
                                <span>{diff}</span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 mb-1">
                        Justificativa de Preço
                      </h4>
                      <p className="text-sm text-gray-700">{offer.priceJustification}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 mb-1">Call to Action</h4>
                      <p className="text-sm text-gray-700">{offer.callToAction}</p>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="outline"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              Anterior
            </Button>
            <span className="text-sm text-gray-600">
              {offset + 1} - {Math.min(offset + limit, total)} de {total}
            </span>
            <Button
              variant="outline"
              disabled={offset + limit >= total}
              onClick={() => setOffset(offset + limit)}
            >
              Próximo
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

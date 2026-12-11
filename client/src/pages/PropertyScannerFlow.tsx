import { useState } from "react";
import { useLocation } from "wouter";
import { PropertyCamera } from "@/components/PropertyCamera";
import { PropertyMetadataForm, type PropertyMetadata } from "@/components/PropertyMetadataForm";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";

type Step = "camera" | "metadata" | "generating" | "offer" | "staircase";

interface GeneratedOfferDisplay {
  title: string;
  professionalDescription: string;
  sellingStrategy: string;
  keyDifferentials: string[];
  recommendedPrice: number;
  priceJustification: string;
  callToAction: string;
  targetAudience: string;
  marketAnalysis: string;
  nextSteps: string[];
}

export default function PropertyScannerFlow() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState<Step>("camera");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [generatedOffer, setGeneratedOffer] = useState<GeneratedOfferDisplay | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analysisConfidence, setAnalysisConfidence] = useState<number | undefined>();

  const generateOfferMutation = trpc.offers.generateOffer.useMutation({
    onSuccess: (data) => {
      setGeneratedOffer(data.offer);
      setCurrentStep("offer");
    },
    onError: (error) => {
      setError(error.message || "Erro ao gerar oferta");
      setCurrentStep("metadata");
    },
  });

  const analyzeImageMutation = trpc.imageAnalysis.analyzeImageForForm.useMutation({
    onSuccess: (data) => {
      setAnalysisConfidence(data.confidence);
    },
    onError: (error) => {
      console.error("Image analysis error:", error);
      setError("Erro ao analisar imagem. Preencha os dados manualmente.");
    },
  });

  const saveOfferMutation = trpc.offersHistory.createOffer.useMutation({
    onSuccess: (data) => {
      console.log("Oferta salva com sucesso:", data.offerId);
    },
    onError: (error) => {
      console.error("Erro ao salvar oferta:", error);
    },
  });

  const handleImageCapture = (file: File, preview: string) => {
    setCapturedImage(preview);
    setCurrentStep("metadata");
    setError(null);
  };

  const handleMetadataSubmit = async (metadata: PropertyMetadata) => {
    setCurrentStep("generating");
    setError(null);

    try {
      await generateOfferMutation.mutateAsync({
        type: metadata.type,
        price: metadata.price,
        location: metadata.location,
        bedrooms: metadata.bedrooms,
        bathrooms: metadata.bathrooms,
        area: metadata.area,
        description: metadata.description,
        features: metadata.features,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      setCurrentStep("metadata");
    }
  };

  const handleProceedToStaircase = async () => {
    if (!generatedOffer) return;

    try {
      // Save the offer to database
      await saveOfferMutation.mutateAsync({
        propertyType: "residential",
        propertyPrice: generatedOffer.recommendedPrice,
        propertyLocation: generatedOffer.targetAudience || "Não informado",
        propertyDescription: generatedOffer.professionalDescription,
        propertyFeatures: JSON.stringify(generatedOffer.keyDifferentials),
        title: generatedOffer.title,
        professionalDescription: generatedOffer.professionalDescription,
        sellingStrategy: generatedOffer.sellingStrategy,
        keyDifferentials: JSON.stringify(generatedOffer.keyDifferentials),
        recommendedPrice: generatedOffer.recommendedPrice,
        priceJustification: generatedOffer.priceJustification,
        callToAction: generatedOffer.callToAction,
        targetAudience: generatedOffer.targetAudience,
        marketAnalysis: generatedOffer.marketAnalysis,
        nextSteps: JSON.stringify(generatedOffer.nextSteps),
        imageUrl: capturedImageUrl || undefined,
        analysisConfidence: analysisConfidence,
      });

      // Navigate to chat with the generated offer
      navigate("/chat");
    } catch (err) {
      setError("Erro ao salvar oferta. Tente novamente.");
    }
  };

  const handleBackToCamera = () => {
    setCapturedImage(null);
    setCurrentStep("camera");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="max-w-2xl mx-auto">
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
          <h1 className="text-3xl font-bold text-gray-900">Escanear Imóvel</h1>
          <p className="text-gray-600 mt-2">
            Capture uma foto ou faça upload de uma imagem do imóvel para gerar uma oferta profissional
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8 flex gap-2">
          {["camera", "metadata", "generating", "offer"].map((step, idx) => (
            <div
              key={step}
              className={`h-2 flex-1 rounded-full transition-colors ${
                ["camera", "metadata", "generating", "offer"].indexOf(currentStep) >= idx
                  ? "bg-black"
                  : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 p-4 border-red-200 bg-red-50">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Erro</h3>
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Camera Step */}
        {currentStep === "camera" && (
          <PropertyCamera onImageCapture={handleImageCapture} isLoading={false} />
        )}

        {/* Metadata Step */}
        {currentStep === "metadata" && (
          <div className="space-y-4">
            {capturedImage && (
              <Card className="p-4">
                <img src={capturedImage} alt="Imóvel capturado" className="w-full rounded-lg" />
                <Button
                  onClick={handleBackToCamera}
                  variant="outline"
                  className="w-full mt-4"
                >
                  Trocar Foto
                </Button>
              </Card>
            )}
            <PropertyMetadataForm
              onSubmit={handleMetadataSubmit}
              isLoading={generateOfferMutation.isPending}
              onAnalyzeImage={capturedImageUrl ? async () => {
                await analyzeImageMutation.mutateAsync({ imageUrl: capturedImageUrl });
              } : undefined}
              isAnalyzingImage={analyzeImageMutation.isPending}
              analysisConfidence={analysisConfidence}
            />
          </div>
        )}

        {/* Generating Step */}
        {currentStep === "generating" && (
          <Card className="p-8 text-center">
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="animate-spin">
                  <div className="w-12 h-12 border-4 border-gray-300 border-t-black rounded-full" />
                </div>
              </div>
              <h2 className="text-xl font-semibold">Gerando Oferta Profissional...</h2>
              <p className="text-gray-600">
                Estamos analisando o imóvel e criando uma oferta estratégica com a IA
              </p>
            </div>
          </Card>
        )}

        {/* Offer Display Step */}
        {currentStep === "offer" && generatedOffer && (
          <div className="space-y-6">
            {/* Main Offer Card */}
            <Card className="p-6 border-2 border-black">
              <div className="flex items-start gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{generatedOffer.title}</h2>
                </div>
              </div>

              {/* Professional Description */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-2">Descrição Profissional</h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {generatedOffer.professionalDescription}
                </p>
              </div>

              {/* Key Differentials */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-3">Principais Diferenciais</h3>
                <ul className="space-y-2">
                  {generatedOffer.keyDifferentials.map((diff, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-black font-bold">•</span>
                      <span className="text-gray-700">{diff}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Selling Strategy */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-2">Estratégia de Venda</h3>
                <p className="text-gray-700 leading-relaxed">{generatedOffer.sellingStrategy}</p>
              </div>

              {/* Target Audience */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-2">Público-Alvo Ideal</h3>
                <p className="text-gray-700 leading-relaxed">{generatedOffer.targetAudience}</p>
              </div>

              {/* Price Recommendation */}
              <div className="mb-6 pb-6 border-b bg-gray-50 p-4 rounded">
                <h3 className="font-semibold text-gray-900 mb-2">Recomendação de Preço</h3>
                <div className="text-3xl font-bold text-black mb-2">
                  R$ {generatedOffer.recommendedPrice.toLocaleString("pt-BR")}
                </div>
                <p className="text-gray-700 text-sm">{generatedOffer.priceJustification}</p>
              </div>

              {/* Market Analysis */}
              <div className="mb-6 pb-6 border-b">
                <h3 className="font-semibold text-gray-900 mb-2">Análise de Mercado</h3>
                <p className="text-gray-700 leading-relaxed">{generatedOffer.marketAnalysis}</p>
              </div>

              {/* Call to Action */}
              <div className="mb-6 pb-6 border-b bg-black text-white p-4 rounded">
                <h3 className="font-semibold mb-2">Call to Action</h3>
                <p className="text-lg">{generatedOffer.callToAction}</p>
              </div>

              {/* Next Steps */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Próximos Passos</h3>
                <ol className="space-y-2">
                  {generatedOffer.nextSteps.map((step, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="font-bold text-black">{idx + 1}.</span>
                      <span className="text-gray-700">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleBackToCamera}
                variant="outline"
                className="flex-1"
              >
                Escanear Outro Imóvel
              </Button>
              <Button
                onClick={handleProceedToStaircase}
                className="flex-1 bg-black text-white hover:bg-gray-900"
              >
                Ir para Chat
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

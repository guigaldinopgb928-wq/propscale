import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, Download, Share2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";
import { toast } from "sonner";

interface ResultData {
  flowType: string;
  data: Record<string, any>;
}

interface ProcessingStep {
  id: string;
  title: string;
  description: string;
  content?: string;
  isProcessing: boolean;
  isComplete: boolean;
}

// Flow-specific configurations
const FLOW_CONFIGS: Record<string, { title: string; steps: ProcessingStep[] }> = {
  "viral-content": {
    title: "Conteúdo Viral Gerado",
    steps: [
      {
        id: "narratives",
        title: "Ideias de Narrativas Criativas",
        description: "Gerando múltiplos ângulos de storytelling...",
        isProcessing: true,
        isComplete: false,
      },
      {
        id: "titles",
        title: "Títulos e Headlines Impactantes",
        description: "Criando opções de títulos...",
        isProcessing: false,
        isComplete: false,
      },
      {
        id: "structure",
        title: "Estrutura Dinâmica do Vídeo",
        description: "Montando roteiro criativo...",
        isProcessing: false,
        isComplete: false,
      },
      {
        id: "creative-info",
        title: "Apresentação Criativa das Informações",
        description: "Transformando dados em conteúdo atrativo...",
        isProcessing: false,
        isComplete: false,
      },
      {
        id: "strategy",
        title: "Estratégia de Postagem",
        description: "Definindo melhor horário e plataforma...",
        isProcessing: false,
        isComplete: false,
      },
    ],
  },
  "conversation-analysis": {
    title: "Análise de Conversa",
    steps: [
      {
        id: "analysis",
        title: "Diagnóstico Completo",
        description: "Analisando qualidade da comunicação e gerando recomendações...",
        isProcessing: true,
        isComplete: false,
      },
    ],
  },
  "killer-offer": {
    title: "Oferta Irresistível Gerada",
    steps: [
      {
        id: "offer",
        title: "Oferta Completa",
        description: "Estruturando oferta com benefícios e call-to-action...",
        isProcessing: true,
        isComplete: false,
      },
    ],
  },
};

export default function Result() {
  const [, navigate] = useLocation();
  const [resultData, setResultData] = useState<ResultData | null>(null);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flowTitle, setFlowTitle] = useState<string>("Resultado");
  const hasInitiatedRef = useRef(false);

  // Get flow configuration
  const getFlowConfig = (flowType: string) => {
    return FLOW_CONFIGS[flowType] || FLOW_CONFIGS["viral-content"];
  };

  // Viral Content Mutation
  const generateViralContentMutation = trpc.ai.generateViralContent.useMutation({
    onSuccess: (response: any) => {
      processAIResponse(response, "viral-content");
    },
    onError: (err: any) => {
      console.error("AI generation error:", err);
      setError("Erro ao gerar conteúdo. Tente novamente.");
      setIsLoading(false);
    },
  });

  // Conversation Analysis Mutation
  const analyzeConversationMutation = trpc.ai.analyzeConversation.useMutation({
    onSuccess: (response: any) => {
      processAIResponse(response, "conversation-analysis");
    },
    onError: (err: any) => {
      console.error("Conversation analysis error:", err);
      setError("Erro ao analisar conversa. Tente novamente.");
      setIsLoading(false);
    },
  });

  // Killer Offer Mutation
  const generateKillerOfferMutation = trpc.ai.generateKillerOffer.useMutation({
    onSuccess: (response: any) => {
      processAIResponse(response, "killer-offer");
    },
    onError: (err: any) => {
      console.error("Killer offer error:", err);
      setError("Erro ao gerar oferta. Tente novamente.");
      setIsLoading(false);
    },
  });

  // PDF Mutations - Removed (using new export system)

  // Process AI response and update steps progressively
  const processAIResponse = (response: any, flowType: string) => {
    const config = getFlowConfig(flowType);

    // Map response to steps based on flow type
    let contentMap: Record<string, string> = {};

    if (flowType === "viral-content") {
      contentMap = {
        narratives: (response.narrativas || []).join("\n\n"),
        titles: (response.titulos || []).join("\n\n"),
        structure: response.estruturaVideo || "",
        "creative-info": response.informacoesCriativas || "",
        strategy: `🕐 Melhor Horário: ${response.estrategiaPostagem?.melhorHorario || ""}\n#️⃣ Hashtags: ${(response.estrategiaPostagem?.hashtags || []).join(", ")}\n💡 Dicas: ${response.estrategiaPostagem?.dicas || ""}`,
      };
    } else if (flowType === "conversation-analysis") {
      // Consolidate all response into single analysis field
      const fullAnalysis = response.analysis || response || "";
      contentMap = {
        analysis: fullAnalysis,
      };
    } else if (flowType === "killer-offer") {
      // Consolidate all response into single offer field
      const fullOffer = response.offer || response || "";
      contentMap = {
        offer: fullOffer,
      };
    }

    // Update steps progressively - mark each as complete only when content is available
    setProcessingSteps((prev) =>
      prev.map((step) => {
        const hasContent = contentMap[step.id];
        return {
          ...step,
          content: contentMap[step.id] || "",
          isComplete: hasContent ? true : false,
          isProcessing: hasContent ? false : true,
        };
      })
    );

    setIsLoading(false);
  };

  // Initialize: get data and call AI (only once)
  useEffect(() => {
    if (hasInitiatedRef.current) return;
    hasInitiatedRef.current = true;

    const stored = sessionStorage.getItem("resultData");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setResultData(data);

        const config = getFlowConfig(data.flowType);
        setFlowTitle(config.title);
        setProcessingSteps([...config.steps]);

        console.log("[Result] Flow type:", data.flowType);
        console.log("[Result] Data:", data.data);

        // Map data keys to API schema
        let mappedData = data.data;

        if (data.flowType === "conversation-analysis") {
          // Map conversation flow data to analyzeConversation schema
          const sourceMap: Record<string, string> = {
            Indicação: "indicacao",
            Anúncio: "anuncio",
            "Busca orgânica": "outro",
            "Rede social": "outro",
            Outro: "outro",
          };
          mappedData = {
            howClientArrived: sourceMap[data.data.customerSource] || "outro",
            conversationText: data.data.conversationDetails || "",
            isAudio: data.data.conversationType === "Áudio",
          };
          console.log("[Result] Mapped conversation data:", mappedData);
        } else if (data.flowType === "killer-offer") {
          // Map killer offer flow data to generateKillerOffer schema
          const standardMap: Record<string, string> = {
            "Minha Casa Minha Vida": "minha-casa-minha-vida",
            "Padrão Médio": "medio",
            "Leilão Caixa": "leilao-caixa",
            "Alto Padrão": "luxo",
            Luxo: "luxo",
          };
          mappedData = {
            propertyDetails: `${data.data.city}, ${data.data.state}`,
            propertyStandard: standardMap[data.data.standard] || "medio",
            propertyStrengths: data.data.strengths || "",
            propertyWeaknesses: data.data.weaknesses || "",
          };
          console.log("[Result] Mapped killer offer data:", mappedData);
        }

        // Call appropriate mutation based on flow type
        if (data.flowType === "viral-content") {
          console.log("[Result] Calling generateViralContent");
          // Map viral content flow data to generateViralContent schema
          const contentTypeMap: Record<string, string> = {
            "Casa para vender": "venda",
            "Projeto": "projeto",
            "Casa para alugar": "aluguel",
          };
          const standardMap: Record<string, string> = {
            "Minha Casa Minha Vida": "minha-casa-minha-vida",
            "Padrão Médio": "medio",
            "Leilão Caixa": "leilao-caixa",
            "Alto Padrão": "luxo",
            Luxo: "luxo",
          };
          const clientOriginMap: Record<string, string> = {
            "Mesma cidade": "mesma-cidade",
            "Outra cidade": "outra-cidade",
            "Outro estado": "outro-estado",
          };
          const contentGoalMap: Record<string, string> = {
            "Seguidor/Viral": "seguidor",
            "Anúncio/Venda": "anuncio",
            "Autoridade": "autoridade",
          };
          const platformMap: Record<string, string> = {
            "Instagram": "instagram",
            "Facebook": "facebook",
            "TikTok": "tiktok",
            "Combinado": "combinado",
          };
          const adPlatformMap: Record<string, string> = {
            "Google Ads": "google-ads",
            "Meta Ads": "meta-ads",
            "Os dois": "ambos",
          };
          
          mappedData = {
            contentType: contentTypeMap[data.data.contentType] || "venda",
            state: data.data.state || "",
            city: data.data.city || "",
            attractions: data.data.attractions || "",
            propertyStandard: standardMap[data.data.standard] || "medio",
            value: data.data.value || "",
            clientOrigin: clientOriginMap[data.data.customerSource] || "mesma-cidade",
            clientNeeds: data.data.clientNeeds || data.data.needs || "",
            contentGoal: contentGoalMap[data.data.contentGoal] || "seguidor",
            hasSite: data.data.hasSite || false,
            adPlatform: adPlatformMap[data.data.adPlatform] || undefined,
            postingPlatforms: platformMap[data.data.postingPlatforms] || "combinado",
          };
          console.log("[Result] Mapped viral content data:", mappedData);
          generateViralContentMutation.mutate(mappedData);
        } else if (data.flowType === "conversation-analysis") {
          console.log("[Result] Calling analyzeConversation");
          analyzeConversationMutation.mutate(mappedData);
        } else if (data.flowType === "killer-offer") {
          console.log("[Result] Calling generateKillerOffer");
          generateKillerOfferMutation.mutate(mappedData);
        } else {
          setError(`Fluxo desconhecido: ${data.flowType}`);
          setIsLoading(false);
        }
      } catch (e) {
        console.error("Error parsing result data:", e);
        setError("Erro ao carregar dados. Volte e tente novamente.");
        setIsLoading(false);
      }
    } else {
      setError("Nenhum dado encontrado. Volte e tente novamente.");
      setIsLoading(false);
    }
  }, []);

  // PDF generation for all flows - Deprecated
  const generatePDF = async (flowType: string, steps: ProcessingStep[]) => {
    try {
      toast.info("Funcionalidade de PDF será implementada em breve");
    } catch (err) {
      console.error("PDF error:", err);
      toast.error("Erro ao gerar PDF");
    }
  };

  const downloadPDF = (base64: string, filename: string) => {
    // Deprecated - using new export system
  };

  const handleDownloadPDF = async () => {
    toast.info("Funcionalidade de download será implementada em breve");
    // await generatePDF(resultData?.flowType || "", processingSteps);
  };

  const handleShare = (platform: string) => {
    const content = processingSteps
      .map((s) => `${s.title}: ${s.content}`)
      .join("\n\n");

    const shareText = `${flowTitle}\n\n${content}`;
    const shareUrl = window.location.href;

    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
      copy: "",
    };

    if (platform === "copy") {
      navigator.clipboard.writeText(shareText);
      toast.success("Conteúdo copiado!");
    } else if (urls[platform]) {
      window.open(urls[platform], "_blank");
      toast.success(`Compartilhado no ${platform}!`);
    }
  };

  const handleBack = () => {
    sessionStorage.removeItem("resultData");
    navigate("/chat");
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Erro</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={handleBack} className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={handleBack}
              variant="ghost"
              size="sm"
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">{flowTitle}</h1>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleDownloadPDF}
              disabled={isLoading}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
            <Button
              onClick={() => handleShare("copy")}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Copy className="w-4 h-4" />
              <span className="hidden sm:inline">Copiar</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {processingSteps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "bg-white rounded-lg shadow-md overflow-hidden transition-all",
                step.isProcessing ? "border-l-4 border-blue-500" : "border-l-4 border-green-500"
              )}
            >
              <div className={cn(
                "p-4 border-b",
                step.isProcessing
                  ? "bg-gradient-to-r from-blue-50 to-blue-100"
                  : "bg-gradient-to-r from-green-50 to-green-100"
              )}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {index + 1}. {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {step.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {step.isProcessing && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-semibold">Processando...</span>
                      </div>
                    )}
                    {step.isComplete && (
                      <div className="text-green-600 text-sm font-semibold">
                        ✓ Concluído
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {step.content && (
                <div className="p-6">
                  <div className="prose prose-sm max-w-none">
                    <Streamdown>{step.content}</Streamdown>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      {!isLoading && (
        <div className="bg-white border-t border-slate-200 sticky bottom-0">
          <div className="max-w-4xl mx-auto px-4 py-4 flex gap-2 justify-center flex-wrap">
            <Button
              onClick={() => handleShare("whatsapp")}
              variant="outline"
              className="gap-2"
            >
              <Share2 className="w-4 h-4" />
              WhatsApp
            </Button>
            <Button
              onClick={() => handleShare("facebook")}
              variant="outline"
              className="gap-2"
            >
              <Share2 className="w-4 h-4" />
              Facebook
            </Button>
            <Button
              onClick={() => handleShare("twitter")}
              variant="outline"
              className="gap-2"
            >
              <Share2 className="w-4 h-4" />
              Twitter
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

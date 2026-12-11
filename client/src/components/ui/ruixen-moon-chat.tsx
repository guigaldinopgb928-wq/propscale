import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GlowyWavesHero } from "@/components/ui/glowy-waves-hero";
import { FileUploadModal } from "@/components/ui/file-upload-modal";
import { useConversationHistory } from "@/hooks/useConversationHistory";
import { useModeAwareChat } from "@/hooks/useModeAwareChat";
import { getNextQuestion, getQuestionOptions, getFlowProgress, getTotalApplicableSteps, type FlowType } from "@/lib/conversationFlows";
import {
  Zap,
  MessageSquare,
  Flame,
  TrendingUp,
  BarChart3,
  Sparkles,
  ArrowUpIcon,
  Paperclip,
  X,
  Loader2,
} from "lucide-react";

interface AutoResizeProps {
  minHeight: number;
  maxHeight?: number;
}

function useAutoResizeTextarea({ minHeight, maxHeight }: AutoResizeProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }

      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Infinity)
      );
      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    if (textareaRef.current) textareaRef.current.style.height = `${minHeight}px`;
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

export default function RuixenMoonChat() {
  const [, navigate] = useLocation();
  const [message, setMessage] = useState("");
  const [activeFlow, setActiveFlow] = useState<FlowType | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadType, setUploadType] = useState<"property" | "whatsapp">("property");
  const [currentMode, setCurrentMode] = useState<string | null>(null);
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 48,
    maxHeight: 150,
  });

  const {
    context,
    isLoaded,
    updateContext,
    setContextData,
    clearHistory,
  } = useConversationHistory();

  // Initialize mode-aware chat with flow type
  const modeAwareChat = useModeAwareChat(activeFlow || undefined);

  // Get current question if in a flow
  const currentQuestion = activeFlow
    ? getNextQuestion(activeFlow, context.step || 0, context.data || {})
    : null;

  // Get dynamic options for current question
  const questionOptions = currentQuestion && activeFlow
    ? getQuestionOptions(activeFlow, context.step || 0, context.data || {})
    : [];

  const handleStartFlow = (flowType: FlowType) => {
    setActiveFlow(flowType);
    setCurrentMode(flowType); // Set mode based on flow type
    updateContext({
      flowType,
      step: 0,
      data: {},
    });
  };

  const handleChoiceSelect = (option: any) => {
    if (!activeFlow || !currentQuestion) return;

    // Save answer to context
    setContextData(currentQuestion.dataKey, option);

    // Move to next step
    const nextStep = (context.step || 0) + 1;
    updateContext({ step: nextStep });

    // Get next question
    const nextQuestion = getNextQuestion(activeFlow, nextStep, { ...context.data, [currentQuestion.dataKey]: option });

      if (!nextQuestion) {
        // Flow complete
        setIsProcessing(true);
        setTimeout(() => {
          // Save result data to session storage
          sessionStorage.setItem('resultData', JSON.stringify({
            flowType: activeFlow,
            mode: currentMode,
            data: { ...context.data, [currentQuestion.dataKey]: option },
          }));
        setIsProcessing(false);
        setActiveFlow(null);
        updateContext({ flowType: undefined, step: 0 });
        // Navigate to result page
        navigate('/result');
      }, 2000);
    }
  };

  const handleSend = () => {
    if (!message.trim() || !activeFlow || !currentQuestion) return;

    if (currentQuestion.type === 'text' || currentQuestion.type === 'number') {
      // Save answer to context
      setContextData(currentQuestion.dataKey, message);

      // Move to next step
      const nextStep = (context.step || 0) + 1;
      updateContext({ step: nextStep });

      // Get next question
      const nextQuestion = getNextQuestion(activeFlow, nextStep, { ...context.data, [currentQuestion.dataKey]: message });

      if (!nextQuestion) {
        // Flow complete
        setIsProcessing(true);
        setTimeout(() => {
          // Save result data to session storage
          sessionStorage.setItem('resultData', JSON.stringify({
            flowType: activeFlow,
            mode: currentMode,
            data: { ...context.data, [currentQuestion.dataKey]: message },
          }));
          setIsProcessing(false);
          setActiveFlow(null);
          updateContext({ flowType: undefined, step: 0 });
          // Navigate to result page
          navigate('/result');
        }, 2000);
      }

      setMessage("");
      adjustHeight(true);
    }
  };

  if (!isLoaded) {
    return (
      <div className="relative w-full min-h-screen bg-white flex items-center justify-center">
        <GlowyWavesHero />
        <div className="relative z-10 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-black/40 mx-auto mb-4" />
          <p className="text-black/70">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen bg-white flex flex-col items-center justify-center">
      {/* Glowy Waves Background */}
      <GlowyWavesHero />

      {/* Content Layer - Centered */}
      <div className="relative z-10 w-full max-w-2xl px-4">
        {isProcessing ? (
          // Loading State
          <div className="text-center space-y-6">
            <Loader2 className="w-16 h-16 animate-spin text-black/40 mx-auto" />
            <p className="text-black/70 text-lg">Processando suas informações...</p>
          </div>
        ) : activeFlow && currentQuestion ? (
          // Active Flow - Show Current Question
          <div className="space-y-8">
            {/* Mode Indicator */}
            {currentMode && (
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent rounded-full text-xs font-medium text-accent">
                  <Zap className="w-3 h-3" />
                  <span>Modo: {currentMode.replace('-', ' ').toUpperCase()}</span>
                </div>
              </div>
            )}

            {/* Question */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-black mb-2">
                {currentQuestion.question}
              </h2>
              <div className="flex items-center justify-center gap-2 text-sm text-black/50">
                <div className="flex-1 h-1 bg-black/10 rounded-full">
                  <div
                    className="h-1 bg-black rounded-full transition-all"
                    style={{
                      width: `${activeFlow && context.step ? getFlowProgress(activeFlow, context.step, getTotalApplicableSteps(activeFlow, context.data || {})) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Answer Options */}
            {currentQuestion.type === 'choice' ? (
              <div className="space-y-3 flex flex-col max-h-96 overflow-y-auto">
                {questionOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleChoiceSelect(option)}
                    className={cn(
                      "w-full px-6 py-4 rounded-xl border-2 transition-all text-left font-medium",
                      "hover:border-black hover:bg-black/5 active:scale-95",
                      "border-black/20 text-black/80"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              // Text Input
              <div className="space-y-4">
                <div className="relative bg-white border border-black/20 rounded-2xl shadow-lg">
                  {currentQuestion.type === 'text' ? (
                    <Textarea
                      ref={textareaRef}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        adjustHeight();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      placeholder="Digite sua resposta..."
                      className={cn(
                        "w-full px-6 py-4 resize-none border-none",
                        "bg-transparent text-black text-base",
                        "focus-visible:ring-0 focus-visible:ring-offset-0",
                        "placeholder:text-black/40 min-h-[56px]"
                      )}
                      style={{ overflow: "hidden" }}
                    />
                  ) : (
                    <input
                      type="number"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSend();
                        }
                      }}
                      placeholder="Digite o número..."
                      className={cn(
                        "w-full px-6 py-4 border-none",
                        "bg-transparent text-black text-base",
                        "focus-visible:ring-0 focus-visible:ring-offset-0",
                        "placeholder:text-black/40"
                      )}
                    />
                  )}

                  {/* Footer Buttons */}
                  <div className="flex items-center justify-between px-6 pb-4">
                    <button
                      onClick={() => {
                        setUploadType(activeFlow === "conversation-analysis" ? "whatsapp" : "property");
                        setUploadModalOpen(true);
                      }}
                      className="text-black/60 hover:text-black hover:bg-black/5 p-2 rounded-lg transition-colors"
                      aria-label="Anexar arquivo"
                    >
                      <Paperclip className="w-5 h-5" />
                    </button>

                    <button
                      onClick={handleSend}
                      disabled={!message.trim()}
                      className={cn(
                        "flex items-center gap-2 px-6 py-2 rounded-full font-medium transition-all active:scale-95",
                        message.trim()
                          ? "bg-black text-white hover:bg-black/90"
                          : "bg-black/10 text-black/40 cursor-not-allowed"
                      )}
                      aria-label="Enviar mensagem"
                    >
                      <ArrowUpIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Cancel Button */}
            <div className="flex justify-center">
              <button
                onClick={() => {
                  setActiveFlow(null);
                  setCurrentMode(null);
                  updateContext({ flowType: undefined, step: 0 });
                  setMessage("");
                }}
                className="text-black/50 hover:text-black/70 text-sm transition-colors flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          // Initial State - Show Title and Quick Actions
          <div className="space-y-8">
            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-black drop-shadow-lg">
                Real Estate IA
              </h1>
              <p className="mt-3 text-black/70 text-base">
                Crie um marketing para sua casa aqui.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-center flex-wrap gap-3">
              <QuickAction
                icon={<Zap className="w-4 h-4" />}
                label="Criar conteúdo viral"
                onClick={() => handleStartFlow("viral-content")}
              />
              <QuickAction
                icon={<MessageSquare className="w-4 h-4" />}
                label="Análise de conversa"
                onClick={() => handleStartFlow("conversation-analysis")}
              />
              <QuickAction
                icon={<Flame className="w-4 h-4" />}
                label="Oferta destruidora"
                onClick={() => handleStartFlow("killer-offer")}
              />
              <QuickAction
                icon={<TrendingUp className="w-4 h-4" />}
                label="Roteiro que vende 10x"
                onClick={() => handleStartFlow("sales-script")}
              />
              <QuickAction
                icon={<BarChart3 className="w-4 h-4" />}
                label="Análise de dados"
                onClick={() => handleStartFlow("data-analysis")}
              />
              <QuickAction
                icon={<Sparkles className="w-4 h-4" />}
                label="Gere novas propostas"
                onClick={() => handleStartFlow("new-proposals")}
              />
            </div>
          </div>
        )}
      </div>

      {/* File Upload Modal */}
      <FileUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onFilesAnalyzed={(data) => {
          // Add analyzed file data to context
          setContextData("uploadedFile", {
            type: data.type,
            url: data.url,
            analysis: data.analysis,
          });
          // Optionally navigate to result or show analysis
          console.log("File analyzed:", data);
        }}
        uploadType={uploadType}
      />

      {/* Hover Animation Styles */}
      <style>{`
        @keyframes jumpOut {
          0% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-12px) scale(1.05);
          }
          100% {
            transform: translateY(0px) scale(1);
          }
        }

        .quick-action-button:hover {
          animation: jumpOut 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function QuickAction({ icon, label, onClick }: QuickActionProps) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-full border-black/20 bg-white text-black/90",
        "hover:text-black hover:bg-black/5 hover:border-black/30",
        "transition-colors duration-200",
        "cursor-pointer quick-action-button"
      )}
    >
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </Button>
  );
}

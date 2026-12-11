import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

interface ModeSpecificChatProps {
  onModeDetected?: (mode: string) => void;
  onResponseReceived?: (response: string) => void;
}

type AIMode = 
  | "destroyerOffer"
  | "viralContent"
  | "conversationAnalysis"
  | "salesScript"
  | "dataAnalysis"
  | "proposal";

const MODE_EMOJIS: Record<AIMode, string> = {
  destroyerOffer: "🔥",
  viralContent: "📱",
  conversationAnalysis: "💬",
  salesScript: "📝",
  dataAnalysis: "📊",
  proposal: "📋",
};

const MODE_NAMES: Record<AIMode, string> = {
  destroyerOffer: "Oferta Destruidora",
  viralContent: "Conteúdo Viral",
  conversationAnalysis: "Análise de Conversa",
  salesScript: "Roteiro de Venda",
  dataAnalysis: "Análise de Dados",
  proposal: "Proposta/Contrato",
};

export function ModeSpecificChat({ onModeDetected, onResponseReceived }: ModeSpecificChatProps) {
  const [userMessage, setUserMessage] = useState("");
  const [currentMode, setCurrentMode] = useState<AIMode | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Array<{
    role: "user" | "assistant";
    content: string;
  }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Detect mode mutation
  const detectModeMutation = trpc.aiMode.detectMode.useQuery(
    { message: userMessage },
    {
      enabled: false,
    }
  );

  // Execute mode mutation
  const executeModeMutation = trpc.aiMode.executeMode.useMutation();

  // Get initial questions
  const getInitialQuestions = trpc.aiMode.getInitialQuestions.useQuery(
    { mode: currentMode! },
    {
      enabled: !!currentMode,
    }
  );

  // Validate mode input
  const validateModeInput = trpc.aiMode.validateModeInput.useQuery(
    { mode: currentMode!, userInput: userMessage },
    {
      enabled: !!currentMode && userMessage.length > 0,
    }
  );

  const handleDetectMode = async () => {
    if (!userMessage.trim()) return;

    setIsLoading(true);
    try {
      const result = await detectModeMutation.refetch();
      const data = result.data;

      if (data?.mode) {
        setCurrentMode(data.mode as AIMode);
        onModeDetected?.(data.mode);

        // Add assistant message about mode detection
        setConversationHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.message,
          },
        ]);

        // Add initial questions
        const questions = getInitialQuestions.data?.questions || [];
        if (questions.length > 0) {
          setConversationHistory((prev) => [
            ...prev,
            {
              role: "assistant",
              content: `Vou fazer perguntas específicas para ${MODE_NAMES[data.mode as AIMode]}:\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
            },
          ]);
        }
      } else {
        // No mode detected, show options
        setConversationHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data?.message || "Não consegui identificar o que você quer. Tente ser mais específico.",
          },
        ]);
      }

      setUserMessage("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!userMessage.trim() || !currentMode) return;

    // Add user message to history
    const newHistory = [
      ...conversationHistory,
      {
        role: "user" as const,
        content: userMessage,
      },
    ];
    setConversationHistory(newHistory);

    setIsLoading(true);
    try {
      const result = await executeModeMutation.mutateAsync({
        mode: currentMode,
        userInput: userMessage,
        conversationHistory: newHistory.slice(0, -1), // Exclude the message we just added
      });

      // Add assistant response
      setConversationHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.response,
        },
      ]);

      onResponseReceived?.(result.response);

      // Add next questions if available
      if (result.nextQuestions && result.nextQuestions.length > 0) {
        setConversationHistory((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Próximas perguntas:\n\n${result.nextQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
          },
        ]);
      }
    } finally {
      setUserMessage("");
      setIsLoading(false);
    }
  };

  const handleChangeModeClick = () => {
    setCurrentMode(null);
    setConversationHistory([]);
    setUserMessage("");
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 space-y-4">
      {/* Mode Selector */}
      {!currentMode ? (
        <Card className="p-6 space-y-4">
          <h2 className="text-2xl font-bold">O que você quer fazer?</h2>
          <p className="text-gray-600">
            Escolha uma tarefa e vou fazer perguntas específicas para cada uma.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(Object.keys(MODE_NAMES) as AIMode[]).map((mode) => (
              <Button
                key={mode}
                variant="outline"
                className="h-auto py-4 px-4 flex flex-col items-start gap-2"
                onClick={() => {
                  setCurrentMode(mode);
                  setConversationHistory([
                    {
                      role: "assistant",
                      content: `Ótimo! Vou ajudar você com ${MODE_NAMES[mode]}.\n\nVou fazer perguntas específicas para esta tarefa.`,
                    },
                  ]);
                }}
              >
                <span className="text-2xl">{MODE_EMOJIS[mode]}</span>
                <span className="font-semibold">{MODE_NAMES[mode]}</span>
              </Button>
            ))}
          </div>

          {/* Manual mode detection */}
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Ou descreva o que você quer:</p>
            <div className="flex gap-2">
              <Textarea
                placeholder="Ex: Quero criar um conteúdo viral para este imóvel..."
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleDetectMode}
                disabled={!userMessage.trim() || isLoading}
                size="sm"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Detectar"}
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        /* Chat Interface */
        <Card className="p-6 space-y-4">
          {/* Mode Header */}
          <div className="flex items-center justify-between pb-4 border-b">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{MODE_EMOJIS[currentMode]}</span>
              <div>
                <h3 className="font-bold">{MODE_NAMES[currentMode]}</h3>
                <p className="text-sm text-gray-600">Modo especializado</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleChangeModeClick}
            >
              Mudar
            </Button>
          </div>

          {/* Conversation History */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {conversationHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg ${
                  msg.role === "user"
                    ? "bg-blue-100 text-blue-900 ml-8"
                    : "bg-gray-100 text-gray-900 mr-8"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Processando...</span>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="space-y-2 pt-4 border-t">
            {validateModeInput.data && !validateModeInput.data.isValid && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                {validateModeInput.data.warning}
              </div>
            )}

            <div className="flex gap-2">
              <Textarea
                placeholder="Digite sua resposta..."
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) {
                    handleSendMessage();
                  }
                }}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!userMessage.trim() || isLoading}
                size="sm"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar"}
              </Button>
            </div>
            <p className="text-xs text-gray-500">Ctrl+Enter para enviar</p>
          </div>
        </Card>
      )}
    </div>
  );
}

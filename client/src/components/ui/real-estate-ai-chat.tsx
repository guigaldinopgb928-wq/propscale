"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FileText,
  MessageSquare,
  TrendingUp,
  Sparkles,
  ArrowUpIcon,
  Paperclip,
  Home,
  BarChart3,
  Zap,
  Users,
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

/**
 * Real Estate AI Chat Component
 * 
 * Design Philosophy: Minimalismo Corporativo Elevado
 * - Navy blue (#1e3a5f) primary with gold (#d4a574) accents
 * - Backdrop blur for modern, premium feel
 * - Real estate-specific quick actions
 * - Smooth animations and professional typography
 */
export default function RealEstateAIChat() {
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 48,
    maxHeight: 150,
  });

  const handleSend = () => {
    if (message.trim()) {
      console.log("Sending message:", message);
      setMessage("");
      adjustHeight(true);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#0f1f35] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group"
        aria-label="Abrir chat de IA"
      >
        <MessageSquare className="w-6 h-6 text-white group-hover:text-[#d4a574] transition-colors" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 z-50 w-full h-full md:w-96 md:h-[600px] md:bottom-6 md:right-6 md:rounded-2xl overflow-hidden flex flex-col">
      {/* Background with blur effect */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(30, 58, 95, 0.95) 0%, rgba(15, 31, 53, 0.95) 100%)",
          backdropFilter: "blur(10px)",
        }}
      />

      {/* Header */}
      <div className="relative z-10 border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#d4a574]/20">
            <Sparkles className="w-5 h-5 text-[#d4a574]" />
          </div>
          <div>
            <h3 className="font-poppins font-semibold text-white text-sm">
              Real Estate AI
            </h3>
            <p className="text-xs text-white/60">Seu assistente inteligente</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-white/60 hover:text-white transition-colors"
          aria-label="Fechar chat"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Main content area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="font-poppins font-bold text-2xl text-white mb-2">
            Como posso ajudar?
          </h2>
          <p className="text-sm text-white/70">
            Crie conteúdo, analise conversas, melhore propostas e muito mais.
          </p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
          <QuickAction
            icon={<FileText className="w-4 h-4" />}
            label="Criar Conteúdo"
          />
          <QuickAction
            icon={<MessageSquare className="w-4 h-4" />}
            label="Analisar Chat"
          />
          <QuickAction
            icon={<TrendingUp className="w-4 h-4" />}
            label="Melhorar Oferta"
          />
          <QuickAction
            icon={<Users className="w-4 h-4" />}
            label="Roteiro de Venda"
          />
          <QuickAction
            icon={<BarChart3 className="w-4 h-4" />}
            label="Análise de Dados"
          />
          <QuickAction
            icon={<Zap className="w-4 h-4" />}
            label="Gerar Proposta"
          />
        </div>
      </div>

      {/* Input Box Section */}
      <div className="relative z-10 border-t border-white/10 px-4 py-4">
        <div className="relative bg-white/10 backdrop-blur-md rounded-xl border border-white/20 hover:border-white/30 transition-colors">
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
            placeholder="Digite sua solicitação..."
            className={cn(
              "w-full px-4 py-3 resize-none border-none",
              "bg-transparent text-white text-sm",
              "focus-visible:ring-0 focus-visible:ring-offset-0",
              "placeholder:text-white/40 min-h-[48px]"
            )}
            style={{ overflow: "hidden" }}
          />

          {/* Footer Buttons */}
          <div className="flex items-center justify-between px-3 pb-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Anexar arquivo"
            >
              <Paperclip className="w-4 h-4" />
            </Button>

            <Button
              onClick={handleSend}
              disabled={!message.trim()}
              className={cn(
                "flex items-center gap-1 px-3 py-2 rounded-lg transition-all",
                message.trim()
                  ? "bg-[#d4a574] text-white hover:bg-[#c49560]"
                  : "bg-white/10 text-white/40 cursor-not-allowed"
              )}
              aria-label="Enviar mensagem"
            >
              <ArrowUpIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
}

function QuickAction({ icon, label }: QuickActionProps) {
  return (
    <button
      className="flex flex-col items-center gap-2 p-3 rounded-lg border border-white/20 bg-white/5 hover:bg-white/15 hover:border-white/40 transition-all duration-200 group"
      aria-label={label}
    >
      <div className="text-[#d4a574] group-hover:text-white transition-colors">
        {icon}
      </div>
      <span className="text-xs text-white/70 group-hover:text-white transition-colors text-center">
        {label}
      </span>
    </button>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface MultipleChoiceOption {
  id: string;
  label: string;
  description?: string;
}

export interface MultipleChoiceProps {
  question: string;
  options: MultipleChoiceOption[];
  onSelect: (optionId: string) => void;
  isLoading?: boolean;
  allowMultiple?: boolean;
  selectedOptions?: string[];
}

export function MultipleChoiceInterface({
  question,
  options,
  onSelect,
  isLoading = false,
  allowMultiple = false,
  selectedOptions = [],
}: MultipleChoiceProps) {
  const [selected, setSelected] = useState<string[]>(selectedOptions);

  const handleSelect = (optionId: string) => {
    if (allowMultiple) {
      const newSelected = selected.includes(optionId)
        ? selected.filter((id) => id !== optionId)
        : [...selected, optionId];
      setSelected(newSelected);
    } else {
      setSelected([optionId]);
      onSelect(optionId);
    }
  };

  const handleConfirm = () => {
    if (allowMultiple && selected.length > 0) {
      onSelect(selected.join(","));
    }
  };

  return (
    <div className="space-y-4 p-4 bg-white rounded-lg border border-gray-200">
      {/* Question */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{question}</h3>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <button
              key={option.id}
              onClick={() => handleSelect(option.id)}
              disabled={isLoading}
              className={cn(
                "p-4 rounded-lg border-2 transition-all duration-200 text-left hover:shadow-md active:scale-95",
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              )}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <div
                  className={cn(
                    "w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 flex items-center justify-center",
                    isSelected
                      ? "bg-blue-500 border-blue-500"
                      : "border-gray-300 bg-white"
                  )}
                >
                  {isSelected && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>

                {/* Label and Description */}
                <div className="flex-1">
                  <p className={cn(
                    "font-medium",
                    isSelected ? "text-blue-900" : "text-gray-900"
                  )}>
                    {option.label}
                  </p>
                  {option.description && (
                    <p className={cn(
                      "text-sm mt-1",
                      isSelected ? "text-blue-700" : "text-gray-600"
                    )}>
                      {option.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Confirm Button for Multiple Selection */}
      {allowMultiple && (
        <div className="flex gap-2 pt-4">
          <Button
            onClick={handleConfirm}
            disabled={isLoading || selected.length === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? "Processando..." : "Confirmar Seleção"}
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Preset multiple choice interfaces for common real estate scenarios
 */

export function ContentTypeChoice({
  onSelect,
  isLoading = false,
}: {
  onSelect: (type: string) => void;
  isLoading?: boolean;
}) {
  return (
    <MultipleChoiceInterface
      question="Que tipo de conteúdo você quer criar?"
      options={[
        {
          id: "viral",
          label: "Conteúdo Viral",
          description: "Posts para Instagram que geram engajamento e alcance",
        },
        {
          id: "ads",
          label: "Anúncios Pagos",
          description: "Textos e estratégias para campanhas pagas",
        },
        {
          id: "analysis",
          label: "Análise de Conversa",
          description: "Análise de WhatsApp ou conversas de vendas",
        },
        {
          id: "proposal",
          label: "Análise de Proposta",
          description: "Melhorar propostas comerciais",
        },
      ]}
      onSelect={onSelect}
      isLoading={isLoading}
    />
  );
}

export function PropertyTypeChoice({
  onSelect,
  isLoading = false,
}: {
  onSelect: (type: string) => void;
  isLoading?: boolean;
}) {
  return (
    <MultipleChoiceInterface
      question="Que tipo de imóvel você vende principalmente?"
      options={[
        {
          id: "residential",
          label: "Residencial",
          description: "Apartamentos, casas, condomínios",
        },
        {
          id: "commercial",
          label: "Comercial",
          description: "Lojas, salas, galpões",
        },
        {
          id: "land",
          label: "Terrenos",
          description: "Terrenos urbanos e rurais",
        },
        {
          id: "mixed",
          label: "Misto",
          description: "Vendo de tudo um pouco",
        },
      ]}
      onSelect={onSelect}
      isLoading={isLoading}
    />
  );
}

export function BrokerTypeChoice({
  onSelect,
  isLoading = false,
}: {
  onSelect: (type: string) => void;
  isLoading?: boolean;
}) {
  return (
    <MultipleChoiceInterface
      question="Qual é o seu perfil?"
      options={[
        {
          id: "independent",
          label: "Corretor Independente",
          description: "Trabalho por conta própria",
        },
        {
          id: "agency",
          label: "Imobiliária",
          description: "Tenho uma imobiliária",
        },
        {
          id: "builder",
          label: "Construtor/Incorporador",
          description: "Vendo meus próprios empreendimentos",
        },
      ]}
      onSelect={onSelect}
      isLoading={isLoading}
    />
  );
}

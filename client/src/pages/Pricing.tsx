import { Button } from "@/components/ui/button";
import { CheckCircleIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Pricing() {
  const [frequency, setFrequency] = useState<"monthly" | "yearly">("monthly");
  const [, navigate] = useLocation();

  const plans = [
    {
      name: "Corretor Individual",
      description: "Para corretores que querem começar",
      price: {
        monthly: 99,
        yearly: 990,
      },
      features: [
        "Criação de conteúdo viral",
        "Análise de conversas (WhatsApp)",
        "Killer Offer - 5 por mês",
        "Processo comercial",
        "Histórico de conversas",
        "Suporte por email",
      ],
      cta: "Começar",
      highlighted: false,
    },
    {
      name: "Imobiliária",
      description: "Para donos de imobiliárias",
      price: {
        monthly: 299,
        yearly: 2990,
      },
      features: [
        "Tudo do Corretor Individual",
        "Gerenciar até 10 corretores",
        "Dashboard de analytics",
        "Killer Offer - Ilimitado",
        "Relatórios de desempenho",
        "Suporte prioritário",
        "Treinamento de equipe",
      ],
      cta: "Começar",
      highlighted: true,
    },
    {
      name: "Construtor",
      description: "Para construtoras e incorporadoras",
      price: {
        monthly: 499,
        yearly: 4990,
      },
      features: [
        "Tudo da Imobiliária",
        "Gerenciar múltiplos empreendimentos",
        "Análise de mercado avançada",
        "Integração com CRM",
        "API customizada",
        "Suporte 24/7",
        "Consultor dedicado",
      ],
      cta: "Começar",
      highlighted: false,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="pt-20 pb-12 px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-5xl font-bold text-black mb-4"
        >
          Planos que Crescem com Você
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg text-gray-600 max-w-2xl mx-auto"
        >
          Escolha o plano perfeito para seu negócio imobiliário
        </motion.p>
      </div>

      {/* Frequency Toggle */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex rounded-full border border-gray-200 p-1 bg-gray-50">
          <button
            onClick={() => setFrequency("monthly")}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              frequency === "monthly"
                ? "bg-black text-white"
                : "text-gray-600 hover:text-black"
            }`}
          >
            Mensal
          </button>
          <button
            onClick={() => setFrequency("yearly")}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              frequency === "yearly"
                ? "bg-black text-white"
                : "text-gray-600 hover:text-black"
            }`}
          >
            Anual
            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
              -17%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className={`relative rounded-2xl border-2 p-8 transition-all ${
                plan.highlighted
                  ? "border-black bg-black text-white shadow-2xl transform scale-105"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-4 right-4 bg-yellow-400 text-black px-4 py-1 rounded-full text-sm font-bold">
                  Popular
                </div>
              )}

              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className={`text-sm mb-6 ${plan.highlighted ? "text-gray-300" : "text-gray-600"}`}>
                {plan.description}
              </p>

              <div className="mb-6">
                <span className="text-5xl font-bold">
                  R$ {frequency === "monthly" ? plan.price.monthly : Math.round(plan.price.yearly / 12)}
                </span>
                <span className={`text-sm ${plan.highlighted ? "text-gray-300" : "text-gray-600"}`}>
                  /{frequency === "monthly" ? "mês" : "mês (anual)"}
                </span>
              </div>

              <Button
                onClick={() => navigate("/signup")}
                className={`w-full mb-8 py-3 font-semibold rounded-lg transition-all ${
                  plan.highlighted
                    ? "bg-white text-black hover:bg-gray-100"
                    : "bg-black text-white hover:bg-black/90"
                }`}
              >
                {plan.cta}
              </Button>

              <div className="space-y-4">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="bg-gray-50 py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-black mb-12 text-center">
            Perguntas Frequentes
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "Posso mudar de plano a qualquer momento?",
                a: "Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças entram em vigor no próximo ciclo de cobrança.",
              },
              {
                q: "Existe período de teste gratuito?",
                a: "Sim, oferecemos 7 dias de teste gratuito para todos os planos. Sem necessidade de cartão de crédito.",
              },
              {
                q: "Quais são as formas de pagamento?",
                a: "Aceitamos cartão de crédito (Visa, Mastercard, American Express) e transferência bancária.",
              },
              {
                q: "Há suporte técnico incluído?",
                a: "Sim! Todos os planos incluem suporte. Planos maiores têm suporte prioritário e dedicado.",
              },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-6 rounded-lg border border-gray-200"
              >
                <h3 className="font-semibold text-black mb-2">{item.q}</h3>
                <p className="text-gray-600">{item.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

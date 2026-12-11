import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { User, Building2, Hammer } from "lucide-react";

interface OnboardingProps {
  onComplete: (userType: string) => void;
  userName?: string;
  isLoading?: boolean;
}

export function Onboarding({ onComplete, userName, isLoading = false }: OnboardingProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(isLoading);

  const userTypes = [
    {
      id: "corretor",
      title: "Corretor Individual",
      description: "Sou um corretor independente buscando aumentar minhas vendas",
      icon: <User className="w-8 h-8" />,
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "imobiliaria",
      title: "Dono de Imobiliária",
      description: "Quero criar contas para meus corretores e gerenciar a equipe",
      icon: <Building2 className="w-8 h-8" />,
      color: "from-purple-500 to-purple-600",
    },
    {
      id: "construtor",
      title: "Construtor",
      description: "Sou construtor e quero melhorar minha estratégia de vendas",
      icon: <Hammer className="w-8 h-8" />,
      color: "from-amber-500 to-amber-600",
    },
  ];

  const handleSelect = async (userTypeId: string) => {
    setSelected(userTypeId);
    setLoading(true);
    
    // Simulate API call to save user type
    setTimeout(() => {
      onComplete(userTypeId);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-black/90 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Bem-vindo ao PropScale!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/70 mb-2"
          >
            Olá, {userName || "usuário"}!
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-lg text-white/60"
          >
            Para começar, nos diga qual é o seu perfil:
          </motion.p>
        </div>

        {/* User Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {userTypes.map((type, index) => (
            <motion.button
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
              onClick={() => handleSelect(type.id)}
              disabled={loading}
              className={`relative p-6 rounded-2xl border-2 transition-all duration-300 group ${
                selected === type.id
                  ? "border-white bg-white/10 scale-105"
                  : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
              } ${loading && selected !== type.id ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {/* Gradient background */}
              <div
                className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity bg-gradient-to-br ${type.color}`}
              />

              {/* Content */}
              <div className="relative z-10 flex flex-col items-center text-center space-y-3">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${type.color} text-white`}>
                  {type.icon}
                </div>
                <h3 className="text-lg font-semibold text-white">{type.title}</h3>
                <p className="text-sm text-white/70">{type.description}</p>

                {/* Selection indicator */}
                {selected === type.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="mt-2 w-2 h-2 rounded-full bg-white"
                  />
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="flex justify-center"
        >
          <Button
            onClick={() => selected && handleSelect(selected)}
            disabled={!selected || loading}
            className="px-8 py-6 bg-white text-black hover:bg-white/90 font-semibold text-lg rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Salvando..." : "Continuar"}
          </Button>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center text-white/50 text-sm mt-8"
        >
          Você pode alterar isso nas configurações da sua conta a qualquer momento.
        </motion.p>
      </motion.div>
    </div>
  );
}

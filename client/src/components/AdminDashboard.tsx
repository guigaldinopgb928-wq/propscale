import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, BarChart3, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

interface AdminDashboardProps {
  onLogout?: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const stats = [
    { label: "Usuários Ativos", value: "1,234", icon: Users },
    { label: "Conversas Geradas", value: "5,678", icon: BarChart3 },
    { label: "Taxa de Conversão", value: "34.5%", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-black/90">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold text-white"
          >
            Admin Dashboard
          </motion.h1>
          <Button
            onClick={onLogout}
            variant="outline"
            className="bg-white/10 text-white hover:bg-white/20 border-white/20"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-4 mb-8 border-b border-white/10"
        >
          {[
            { id: "overview", label: "Visão Geral", icon: BarChart3 },
            { id: "users", label: "Usuários", icon: Users },
            { id: "settings", label: "Configurações", icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-all duration-300 ${
                activeTab === tab.id
                  ? "border-white text-white"
                  : "border-transparent text-white/60 hover:text-white/80"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 hover:border-white/40 transition-all duration-300 hover:bg-white/15"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-white/70 font-medium">{stat.label}</h3>
                      <div className="p-3 rounded-lg bg-white/10">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Recent Activity */}
            <motion.div
              variants={itemVariants}
              className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20"
            >
              <h2 className="text-xl font-semibold text-white mb-4">Atividade Recente</h2>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                  >
                    <div>
                      <p className="text-white font-medium">Novo usuário registrado</p>
                      <p className="text-white/60 text-sm">Há {i * 2} minutos</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20"
          >
            <h2 className="text-xl font-semibold text-white mb-4">Gerenciar Usuários</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-white/80 text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4">Nome</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Tipo</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">Usuário {i}</td>
                      <td className="py-3 px-4">user{i}@example.com</td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs">
                          Corretor
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-300 text-xs">
                          Ativo
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="text-white/60 hover:text-white transition-colors">
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <motion.div
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="p-6 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 max-w-2xl"
          >
            <h2 className="text-xl font-semibold text-white mb-6">Configurações da Plataforma</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-white font-medium mb-2">Nome da Plataforma</label>
                <input
                  type="text"
                  defaultValue="PropScale"
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">Email de Suporte</label>
                <input
                  type="email"
                  defaultValue="support@propscale.com"
                  className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-white/40"
                />
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" className="bg-white/10 text-white hover:bg-white/20">
                  Cancelar
                </Button>
                <Button className="bg-white text-black hover:bg-white/90">
                  Salvar Alterações
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

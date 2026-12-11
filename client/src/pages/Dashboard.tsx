import { useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Zap,
  TrendingUp,
  FileText,
  Target,
} from "lucide-react";

/**
 * Dashboard Page - Real Estate SaaS
 * 
 * Features:
 * - Content analytics for the week
 * - Kanban-style marketing calendar
 * - Ads management
 * - Campaign analysis
 * - Professional black & white design
 */
export default function Dashboard() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("analytics");

  const contentStats = [
    { label: "Conteúdos Criados", value: "12", icon: FileText, color: "bg-blue-100" },
    { label: "Engajamento", value: "2.4K", icon: TrendingUp, color: "bg-green-100" },
    { label: "Conversões", value: "48", icon: Target, color: "bg-purple-100" },
    { label: "Impressões", value: "15.2K", icon: BarChart3, color: "bg-orange-100" },
  ];

  const kanbanColumns = [
    {
      title: "Planejado",
      items: [
        { id: 1, title: "Conteúdo sobre Imóvel Premium", date: "20/03" },
        { id: 2, title: "Vídeo Tour Virtual", date: "22/03" },
      ],
    },
    {
      title: "Em Progresso",
      items: [
        { id: 3, title: "Análise de Mercado", date: "18/03" },
      ],
    },
    {
      title: "Publicado",
      items: [
        { id: 4, title: "Dicas de Investimento", date: "15/03" },
        { id: 5, title: "Guia Completo de Compra", date: "10/03" },
      ],
    },
  ];

  const adsCampaigns = [
    {
      name: "Campanha Imóveis Premium",
      status: "Ativa",
      spend: "R$ 1.250",
      reach: "8.5K",
      conversions: "24",
    },
    {
      name: "Anúncio Landing Page",
      status: "Ativa",
      spend: "R$ 850",
      reach: "5.2K",
      conversions: "18",
    },
    {
      name: "Remarketing Visitantes",
      status: "Pausada",
      spend: "R$ 0",
      reach: "3.1K",
      conversions: "6",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/chat")}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-5 h-5 text-black" />
            </button>
            <h1 className="text-2xl font-bold text-black">Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663386264761/4RuVu6ipngqV6PcpwK86Jh/ChatGPT_Image_18_de_mar._de_2026__22_14_31-removebg-preview_3ee708d5.png"
              alt="PropScale Logo"
              className="w-10 h-10 object-contain"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {contentStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">{stat.label}</h3>
                  <div className={`${stat.color} p-2 rounded-lg`}>
                    <Icon className="w-4 h-4 text-gray-700" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-black">{stat.value}</p>
              </div>
            );
          })}
        </section>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === "analytics"
                ? "text-black border-b-2 border-black"
                : "text-gray-600 hover:text-black"
            }`}
          >
            Análise de Conteúdo
          </button>
          <button
            onClick={() => setActiveTab("kanban")}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === "kanban"
                ? "text-black border-b-2 border-black"
                : "text-gray-600 hover:text-black"
            }`}
          >
            Calendário Kanban
          </button>
          <button
            onClick={() => setActiveTab("ads")}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === "ads"
                ? "text-black border-b-2 border-black"
                : "text-gray-600 hover:text-black"
            }`}
          >
            Campanhas de Ads
          </button>
        </div>

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <section className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-xl font-bold text-black mb-6">Análise da Semana</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-black">Conteúdos Publicados</p>
                  <p className="text-sm text-gray-600">12 posts criados esta semana</p>
                </div>
                <p className="text-2xl font-bold text-black">12</p>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-black">Taxa de Engajamento</p>
                  <p className="text-sm text-gray-600">Média de interações por post</p>
                </div>
                <p className="text-2xl font-bold text-black">8.2%</p>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-black">Leads Gerados</p>
                  <p className="text-sm text-gray-600">Novos contatos esta semana</p>
                </div>
                <p className="text-2xl font-bold text-black">48</p>
              </div>
            </div>
          </section>
        )}

        {/* Kanban Tab */}
        {activeTab === "kanban" && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold text-black">Calendário de Marketing</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {kanbanColumns.map((column, idx) => (
                <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                  <h3 className="font-bold text-black mb-4">{column.title}</h3>
                  <div className="space-y-3">
                    {column.items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow cursor-move"
                      >
                        <p className="text-sm font-medium text-black">{item.title}</p>
                        <p className="text-xs text-gray-600 mt-2">{item.date}</p>
                      </div>
                    ))}
                  </div>
                  <button className="w-full mt-4 py-2 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors text-sm">
                    + Adicionar
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Ads Tab */}
        {activeTab === "ads" && (
          <section className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-black">Campanhas Ativas</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-black">
                      Campanha
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-black">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-black">
                      Gasto
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-black">
                      Alcance
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-black">
                      Conversões
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {adsCampaigns.map((campaign, idx) => (
                    <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-black font-medium">
                        {campaign.name}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            campaign.status === "Ativa"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-black">{campaign.spend}</td>
                      <td className="px-6 py-4 text-sm text-black">{campaign.reach}</td>
                      <td className="px-6 py-4 text-sm text-black font-medium">
                        {campaign.conversions}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

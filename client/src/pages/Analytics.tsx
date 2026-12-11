import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, TrendingUp, Eye, Users, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const engagementData = [
  { date: "01/04", likes: 120, comments: 45, shares: 23 },
  { date: "02/04", likes: 235, comments: 89, shares: 45 },
  { date: "03/04", likes: 189, comments: 67, shares: 34 },
  { date: "04/04", likes: 345, comments: 123, shares: 78 },
  { date: "05/04", likes: 412, comments: 156, shares: 92 },
  { date: "06/04", likes: 523, comments: 198, shares: 115 },
  { date: "07/04", likes: 678, comments: 245, shares: 142 },
];

const reachData = [
  { name: "Impressões", value: 12500 },
  { name: "Alcance", value: 8900 },
  { name: "Cliques", value: 3200 },
  { name: "Conversões", value: 450 },
];

const conversionData = [
  { stage: "Visualizações", value: 100 },
  { stage: "Cliques", value: 45 },
  { stage: "Leads", value: 18 },
  { stage: "Vendas", value: 3 },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function Analytics() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const metrics = [
    {
      title: "Engajamento Total",
      value: "1,234",
      change: "+23%",
      icon: Zap,
      color: "text-blue-500",
    },
    {
      title: "Alcance",
      value: "12.5K",
      change: "+45%",
      icon: Eye,
      color: "text-green-500",
    },
    {
      title: "Conversão",
      value: "3.2%",
      change: "+12%",
      icon: TrendingUp,
      color: "text-purple-500",
    },
    {
      title: "Leads Gerados",
      value: "18",
      change: "+67%",
      icon: Users,
      color: "text-orange-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/chat")}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          </div>
          <div className="text-sm text-gray-600">
            Bem-vindo, {user?.name}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.title} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                    <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
                    <p className="text-sm text-green-600 mt-2">{metric.change}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${metric.color}`} />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Engagement Trend */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Engajamento por Dia</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="likes" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="comments" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="shares" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Reach Distribution */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Distribuição de Alcance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reachData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Conversion Funnel */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Funil de Conversão</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={conversionData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="stage" type="category" width={190} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Performance by Content Type */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Performance por Tipo</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Viral", value: 45 },
                    { name: "Anúncios", value: 30 },
                    { name: "Ofertas", value: 15 },
                    { name: "Outros", value: 10 },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Insights */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-blue-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">📊 Insights Principais</h2>
          <div className="space-y-3">
            <p className="text-gray-700">
              ✅ <strong>Engajamento em alta:</strong> Seus últimos 3 vídeos tiveram +45% de engajamento em relação à média
            </p>
            <p className="text-gray-700">
              🎯 <strong>Melhor horário:</strong> Poste entre 19h-21h para máximo alcance
            </p>
            <p className="text-gray-700">
              💡 <strong>Tipo de conteúdo:</strong> Vídeos "Antes & Depois" têm 3x mais conversão
            </p>
            <p className="text-gray-700">
              📈 <strong>Oportunidade:</strong> Aumentar frequência de posts de 3 para 5 por semana pode gerar +60% em leads
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

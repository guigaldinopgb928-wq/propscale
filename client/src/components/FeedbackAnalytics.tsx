import React, { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2 } from "lucide-react";

const COLORS = ["#10b981", "#ef4444"];

export function FeedbackAnalytics() {
  const { data: statsData, isLoading } = trpc.feedback.getFeedbackStats.useQuery();

  const stats = statsData?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">Nenhum feedback disponível ainda</p>
        </CardContent>
      </Card>
    );
  }

  const overallData = [
    { name: "Positivo", value: stats.positive, fill: "#10b981" },
    { name: "Negativo", value: stats.negative, fill: "#ef4444" },
  ];

  const modeData = stats.byMode.map((mode) => ({
    name: mode.mode,
    Positivo: mode.positive,
    Negativo: mode.negative,
  }));

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Feedbacks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Positivos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.positive}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.positivePercentage}% do total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Negativos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{stats.negative}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.negativePercentage}% do total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Taxa de Satisfação</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.positivePercentage}%</p>
            <p className="text-xs text-muted-foreground mt-1">Respostas úteis</p>
          </CardContent>
        </Card>
      </div>

      {/* Overall Feedback Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Distribuição Geral de Feedback</CardTitle>
          <CardDescription>Proporção de respostas úteis vs não úteis</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.total > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={overallData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {overallData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  )) as any}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground py-8">Nenhum dado disponível</p>
          )}
        </CardContent>
      </Card>

      {/* Feedback by Mode */}
      {modeData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Feedback por Modo de IA</CardTitle>
            <CardDescription>Análise de satisfação para cada modo especializado</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={modeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Positivo" fill="#10b981" />
                <Bar dataKey="Negativo" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Mode Details Table */}
      {modeData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Detalhes por Modo</CardTitle>
            <CardDescription>Estatísticas detalhadas para cada modo de IA</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4 font-semibold">Modo</th>
                    <th className="text-center py-2 px-4 font-semibold">Total</th>
                    <th className="text-center py-2 px-4 font-semibold">Positivos</th>
                    <th className="text-center py-2 px-4 font-semibold">Negativos</th>
                    <th className="text-center py-2 px-4 font-semibold">Taxa de Satisfação</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.byMode.map((mode) => {
                    const total = mode.count || 0;
                    const satisfaction = total > 0 ? Math.round((((mode.positive as number) || 0) / total) * 100) : 0;
                    return (
                      <tr key={mode.mode} className="border-b hover:bg-muted/50">
                        <td className="py-2 px-4 font-medium">{mode.mode}</td>
                        <td className="text-center py-2 px-4">{total}</td>
                        <td className="py-2 px-4 text-center text-green-600">{(mode.positive as any) || 0}</td>
                        <td className="py-2 px-4 text-center text-red-600">{(mode.negative as any) || 0}</td>
                        <td className="text-center py-2 px-4">
                          <span className={satisfaction >= 70 ? "text-green-600 font-semibold" : satisfaction >= 50 ? "text-yellow-600 font-semibold" : "text-red-600 font-semibold"}>
                            {satisfaction}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

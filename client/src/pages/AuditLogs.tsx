import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { AlertCircle, CheckCircle2, Search, Download } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function AuditLogs() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [limit] = useState(50);

  // Redirect if not owner (id:3)
  if (user?.id !== 3) {
    navigate('/chat');
    return null;
  }

  // Fetch audit logs
  const { data: logsData, isLoading: logsLoading } = trpc.admin.getAuditLogs.useQuery({
    limit,
    offset: currentPage * limit,
  });

  // Search audit logs
  const { data: searchData, isLoading: searchLoading } = trpc.admin.searchAuditLogs.useQuery(
    { query: searchQuery, limit, offset: 0 },
    { enabled: searchQuery.length > 0 }
  );

  // Get audit stats
  const { data: stats } = trpc.admin.getAuditStats.useQuery();

  const displayLogs = searchQuery.length > 0 ? searchData?.logs : logsData?.logs;
  const isLoading = searchQuery.length > 0 ? searchLoading : logsLoading;
  const total = searchQuery.length > 0 ? searchData?.logs?.length : logsData?.total;

  const getActionColor = (action: string) => {
    if (action.includes('DELETE')) return 'text-red-600';
    if (action.includes('PROMOTE') || action.includes('UPDATE')) return 'text-blue-600';
    if (action.includes('ARCHIVE')) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getStatusIcon = (status: string) => {
    return status === 'success' ? (
      <CheckCircle2 className="w-4 h-4 text-green-600" />
    ) : (
      <AlertCircle className="w-4 h-4 text-red-600" />
    );
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Logs de Auditoria</h1>
          <p className="text-muted-foreground">
            Rastreie todas as ações dos administradores na plataforma
          </p>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Ações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalLogs}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Ações Bem-Sucedidas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.successfulActions}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Ações Falhadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{stats.failedActions}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por ação, usuário, email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(0);
              }}
              className="pl-10"
            />
          </div>
        </div>

        {/* Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Ações</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando logs...
              </div>
            ) : displayLogs && displayLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Data/Hora</th>
                      <th className="text-left py-3 px-4 font-medium">Admin</th>
                      <th className="text-left py-3 px-4 font-medium">Ação</th>
                      <th className="text-left py-3 px-4 font-medium">Alvo</th>
                      <th className="text-left py-3 px-4 font-medium">Status</th>
                      <th className="text-left py-3 px-4 font-medium">IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayLogs.map((log: any) => (
                      <tr key={log.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4 text-xs text-muted-foreground">
                          {format(new Date(log.createdAt), 'dd/MM/yyyy HH:mm:ss', {
                            locale: ptBR,
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium">{log.adminName || 'Admin'}</div>
                            <div className="text-xs text-muted-foreground">{log.adminEmail}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`font-medium ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium">{log.targetType}</div>
                            <div className="text-xs text-muted-foreground">
                              {log.targetName || `ID: ${log.targetId}`}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(log.status)}
                            <span className="capitalize">{log.status}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted-foreground">
                          {log.ipAddress || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Nenhum log encontrado
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {!searchQuery && logsData && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Página {currentPage + 1} de {Math.ceil((logsData.total || 0) / limit)}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={currentPage === 0}
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              >
                Anterior
              </Button>
              <Button
                variant="outline"
                disabled={!logsData.logs || logsData.logs.length < limit}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

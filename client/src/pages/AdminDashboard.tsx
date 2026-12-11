import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, MessageSquare, BarChart3, Search, Trash2, Shield, ShieldOff, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);

  // Redirect if not owner (id:3)
  useEffect(() => {
    if (!authLoading && user?.id !== 3) {
      navigate('/chat');
    }
  }, [authLoading, user, navigate]);

  // User Management Queries
  const { data: usersData, isLoading: usersLoading, refetch: refetchUsers } = trpc.admin.getAllUsers.useQuery(
    { limit: 20, offset: page * 20 },
    { enabled: activeTab === 'users' && user?.id === 3 }
  );

  const { data: userStats } = trpc.admin.getUserStats.useQuery(undefined, {
    enabled: user?.role === 'admin',
  });

  const { data: searchUsersResult } = trpc.admin.searchUsers.useQuery(
    { query: searchQuery, limit: 20 },
    { enabled: searchQuery.length > 0 && activeTab === 'users' && user?.id === 3 }
  );

  // Conversation Management Queries
  const { data: conversationsData, isLoading: conversationsLoading, refetch: refetchConversations } = trpc.admin.getAllConversations.useQuery(
    { limit: 20, offset: page * 20 },
    { enabled: activeTab === 'conversations' && user?.id === 3 }
  );

  const { data: conversationStats } = trpc.admin.getConversationStats.useQuery(undefined, {
    enabled: user?.id === 3,
  });

  const { data: searchConversationsResult } = trpc.admin.searchConversations.useQuery(
    { query: searchQuery, limit: 20 },
    { enabled: searchQuery.length > 0 && activeTab === 'conversations' && user?.id === 3 }
  );

  // Mutations
  const promoteUserMutation = trpc.admin.promoteToAdmin.useMutation({
    onSuccess: () => {
      refetchUsers();
    },
  });

  const demoteUserMutation = trpc.admin.demoteFromAdmin.useMutation({
    onSuccess: () => {
      refetchUsers();
    },
  });

  const deleteUserMutation = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      refetchUsers();
    },
  });

  const archiveConversationMutation = trpc.admin.archiveConversation.useMutation({
    onSuccess: () => {
      refetchConversations();
    },
  });

  const deleteConversationMutation = trpc.admin.deleteConversation.useMutation({
    onSuccess: () => {
      refetchConversations();
    },
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return null;
  }

  const displayUsers = (searchQuery && activeTab === 'users' ? searchUsersResult : usersData?.users) || [];
  const displayConversations = (searchQuery && activeTab === 'conversations' ? searchConversationsResult : conversationsData?.conversations) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Painel de Administração</h1>
          <p className="text-muted-foreground">Gerencie usuários e conversas da plataforma</p>
        </div>
      </div>

      {/* Stats */}
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Users Stats */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total de Usuários</p>
                <p className="text-2xl font-bold text-foreground">{userStats?.totalUsers || 0}</p>
              </div>
              <Users className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Administradores</p>
                <p className="text-2xl font-bold text-foreground">{userStats?.adminCount || 0}</p>
              </div>
              <Shield className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          {/* Conversations Stats */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total de Conversas</p>
                <p className="text-2xl font-bold text-foreground">{conversationStats?.totalConversations || 0}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Conversas Ativas</p>
                <p className="text-2xl font-bold text-foreground">{conversationStats?.activeConversations || 0}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-primary opacity-50" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="users">Usuários</TabsTrigger>
            <TabsTrigger value="conversations">Conversas</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar usuários por nome, email ou telefone..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              {usersLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : displayUsers.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">Nenhum usuário encontrado</p>
                </Card>
              ) : (
                displayUsers.map((userData: any) => (
                  <Card key={userData.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{userData.name || 'Sem nome'}</h3>
                        <p className="text-sm text-muted-foreground">{userData.email}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                            {userData.role === 'admin' ? 'Admin' : 'Usuário'}
                          </span>
                          <span className="text-xs px-2 py-1 bg-secondary/10 text-secondary rounded">
                            {userData.userType || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {userData.role === 'admin' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => demoteUserMutation.mutate({ userId: userData.id })}
                            disabled={demoteUserMutation.isPending}
                          >
                            <ShieldOff className="w-4 h-4 mr-1" />
                            Rebaixar
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => promoteUserMutation.mutate({ userId: userData.id })}
                            disabled={promoteUserMutation.isPending}
                          >
                            <Shield className="w-4 h-4 mr-1" />
                            Promover
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteUserMutation.mutate({ userId: userData.id })}
                          disabled={deleteUserMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Pagination */}
            {!searchQuery && (usersData?.total || 0) > 20 && (
              <div className="flex justify-between items-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {page + 1} de {Math.ceil((usersData?.total || 0) / 20)}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * 20 >= (usersData?.total || 0)}
                >
                  Próxima
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Conversations Tab */}
          <TabsContent value="conversations" className="space-y-4">
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar conversas por título, usuário ou email..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(0);
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              {conversationsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : displayConversations.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">Nenhuma conversa encontrada</p>
                </Card>
              ) : (
                displayConversations.map((conversation: any) => (
                  <Card key={conversation.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{conversation.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {conversation.userName} ({conversation.userEmail})
                        </p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                            {conversation.status}
                          </span>
                          <span className="text-xs px-2 py-1 bg-secondary/10 text-secondary rounded">
                            {conversation.flowType}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => archiveConversationMutation.mutate({ conversationId: conversation.id })}
                          disabled={archiveConversationMutation.isPending || conversation.status === 'archived'}
                        >
                          Arquivar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteConversationMutation.mutate({ conversationId: conversation.id })}
                          disabled={deleteConversationMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Pagination */}
            {!searchQuery && (conversationsData?.total || 0) > 20 && (
              <div className="flex justify-between items-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {page + 1} de {Math.ceil((conversationsData?.total || 0) / 20)}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => p + 1)}
                  disabled={(page + 1) * 20 >= (conversationsData?.total || 0)}
                >
                  Próxima
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

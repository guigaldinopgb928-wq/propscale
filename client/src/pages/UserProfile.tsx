import { useAuth } from "@/_core/hooks/useAuth";
import { ProfilePictureUpload } from "@/components/ProfilePictureUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState } from "react";
import { Mail, Phone, User, Calendar, MessageSquare, ThumbsUp, Settings } from "lucide-react";
import { toast } from "sonner";

export default function UserProfile() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const updateProfileMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Perfil atualizado com sucesso!");
      setIsEditing(false);
    },
    onError: (error: any) => {
      toast.error(error?.message || "Erro ao atualizar perfil");
    },
  });

  const userStatsQuery = trpc.user.getUserStats.useQuery(undefined, {
    enabled: !!user,
  }) as any;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-lg text-gray-600">Você precisa estar autenticado para acessar esta página</p>
        <Button onClick={() => navigate("/auth")}>Fazer Login</Button>
      </div>
    );
  }

  const stats = userStatsQuery.data;
  const initials = user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Meu Perfil</h1>
          <p className="text-gray-600">Gerencie suas informações pessoais e preferências</p>
        </div>

        {/* Profile Overview Card */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.profilePicture ?? undefined} alt={user.name || "User"} />
                <AvatarFallback className="bg-black text-white text-xl">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{user.name || "Usuário"}</CardTitle>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      {user.phone}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Membro desde {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                  </div>
                </div>
              </div>
              <Button variant="outline" onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? "Cancelar" : "Editar"}
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs Section */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="info" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Informações
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Estatísticas
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          {/* Info Tab */}
          <TabsContent value="info">
            <div className="space-y-6">
              {/* Profile Picture Upload */}
              <ProfilePictureUpload
                currentProfilePicture={profilePicture ?? undefined}
                userName={user.name || "User"}
                onUploadSuccess={(newUrl) => setProfilePicture(newUrl)}
              />

              {/* Personal Info Card */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Informações Pessoais</CardTitle>
                  <CardDescription>
                    {isEditing ? "Edite suas informações pessoais" : "Suas informações de perfil"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Seu nome completo"
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg text-gray-700">{user.name || "-"}</div>
                  )}
                </div>

                {/* Email Field */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="seu@email.com"
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg text-gray-700">{user.email || "-"}</div>
                  )}
                </div>

                {/* Phone Field */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="(11) 99999-9999"
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg text-gray-700">{user.phone || "-"}</div>
                  )}
                </div>

                {/* User Type */}
                <div className="space-y-2">
                  <Label>Tipo de Usuário</Label>
                  <div className="p-3 bg-gray-50 rounded-lg text-gray-700 capitalize">{user.userType || "Não especificado"}</div>
                </div>

                {/* Save Button */}
                {isEditing && (
                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={updateProfileMutation.isPending}
                      className="bg-black hover:bg-gray-900"
                    >
                      {updateProfileMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Cancelar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            </div>
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Suas Estatísticas</CardTitle>
                <CardDescription>Resumo da sua atividade na plataforma</CardDescription>
              </CardHeader>
              <CardContent>
                {stats ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Total Conversations */}
                    <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-600 font-medium">Conversas Totais</span>
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                      </div>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalConversations}</p>
                    </div>

                    {/* Feedback Given */}
                    <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-600 font-medium">Feedback Dado</span>
                        <ThumbsUp className="w-5 h-5 text-green-600" />
                      </div>
                      <p className="text-3xl font-bold text-gray-900">{stats.totalFeedback}</p>
                    </div>

                    {/* Positive Feedback Rate */}
                    <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-600 font-medium">Taxa de Satisfação</span>
                        <div className="w-5 h-5 text-purple-600">📊</div>
                      </div>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats.totalFeedback > 0 ? Math.round((stats.positiveFeedback / stats.totalFeedback) * 100) : 0}%
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">Carregando estatísticas...</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Preferências</CardTitle>
                <CardDescription>Gerencie suas configurações de conta</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Notificações</h3>
                  <p className="text-sm text-gray-600">Configurações de notificações em breve</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Privacidade</h3>
                  <p className="text-sm text-gray-600">Configurações de privacidade em breve</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Segurança</h3>
                  <p className="text-sm text-gray-600">Gerenciar senha e autenticação em breve</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

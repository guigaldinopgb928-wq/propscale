import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { Upload, X, Check } from "lucide-react";
import { toast } from "sonner";

interface ProfilePictureUploadProps {
  currentProfilePicture?: string | null;
  userName?: string;
  onUploadSuccess?: (newUrl: string) => void;
}

export function ProfilePictureUpload({
  currentProfilePicture,
  userName = "User",
  onUploadSuccess,
}: ProfilePictureUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.profile.uploadProfilePicture.useMutation({
    onSuccess: (data) => {
      toast.success("Foto de perfil atualizada com sucesso!");
      setPreview(null);
      setSelectedFile(null);
      onUploadSuccess?.(data.profilePictureUrl);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao fazer upload da foto");
    },
    onSettled: () => {
      setIsUploading(false);
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione um arquivo de imagem");
      return;
    }

    // Validate file size (max 5MB)
    const maxSizeInBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      toast.error("A imagem deve ter no máximo 5MB");
      return;
    }

    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !preview) return;

    setIsUploading(true);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64String = (e.target?.result as string).split(",")[1];
        if (!base64String) {
          toast.error("Erro ao processar a imagem");
          setIsUploading(false);
          return;
        }

        await uploadMutation.mutateAsync({
          fileData: base64String,
          mimeType: selectedFile.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const initials = userName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Foto de Perfil</CardTitle>
        <CardDescription>Atualize sua foto de perfil com visualização prévia</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current and Preview Images */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Photo */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Foto Atual</label>
            <div className="flex justify-center p-6 bg-gray-50 rounded-lg">
              <Avatar className="h-32 w-32">
                <AvatarImage src={currentProfilePicture || undefined} alt={userName} />
                <AvatarFallback className="bg-black text-white text-2xl">{initials}</AvatarFallback>
              </Avatar>
            </div>
          </div>

          {/* Preview */}
          {preview ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Visualização</label>
              <div className="flex justify-center p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
                <img
                  src={preview}
                  alt="Preview"
                  className="h-32 w-32 rounded-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Visualização</label>
              <div className="flex items-center justify-center p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-center text-gray-500 text-sm">Nenhuma imagem selecionada</p>
              </div>
            </div>
          )}
        </div>

        {/* File Input */}
        <div className="space-y-2">
          <label htmlFor="profile-picture" className="text-sm font-medium text-gray-700">
            Selecionar Imagem
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              id="profile-picture"
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={isUploading}
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Escolher Imagem
            </Button>
            {selectedFile && (
              <span className="text-sm text-gray-600">{selectedFile.name}</span>
            )}
          </div>
          <p className="text-xs text-gray-500">
            Formatos aceitos: JPG, PNG, WebP, GIF | Tamanho máximo: 5MB
          </p>
        </div>

        {/* Action Buttons */}
        {preview && (
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handleUpload}
              disabled={isUploading}
              className="bg-black hover:bg-gray-900 flex items-center gap-2"
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Salvar Foto
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isUploading}
              className="flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancelar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

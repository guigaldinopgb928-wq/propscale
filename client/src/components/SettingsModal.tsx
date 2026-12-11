import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Camera, X, Loader2 } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { user } = useAuth();
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = trpc.profile.uploadProfilePicture.useMutation();

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(",")[1];
        
        await uploadMutation.mutateAsync({
          fileData: base64,
          mimeType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif",
        });

        // Refresh page to show updated profile picture
        window.location.reload();
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      alert("Erro ao fazer upload da foto. Tente novamente.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Configurações da Conta</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Profile Picture Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Foto de Perfil</h3>
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24">
                {user?.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                    <Camera className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <button
                  onClick={handlePhotoClick}
                  disabled={isUploadingPhoto}
                  className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:opacity-50"
                >
                  {isUploadingPhoto ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  Clique na câmera para alterar sua foto de perfil
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          {/* User Info Section */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-sm font-medium">Informações da Conta</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-600">Nome</label>
                <Input
                  value={user?.name || ""}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">Email</label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">Tipo de Usuário</label>
                <Input
                  value={user?.userType || ""}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

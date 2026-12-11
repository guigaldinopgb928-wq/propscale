import React, { useState } from 'react';
import { Camera, Upload, X, Loader2 } from 'lucide-react';
import { useCamera, isMobileApp } from '@/_core/hooks/useCamera';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface CameraUploadProps {
  onPhotoCapture: (blob: Blob, preview: string) => void;
  disabled?: boolean;
  showLabel?: boolean;
}

/**
 * Componente para capturar fotos usando câmera nativa ou selecionar da galeria
 * Funciona em web (fallback para input file) e mobile (câmera nativa)
 */
export const CameraUpload: React.FC<CameraUploadProps> = ({
  onPhotoCapture,
  disabled = false,
  showLabel = true,
}) => {
  const { takePhoto, pickPhoto, isLoading, error, clearError } = useCamera();
  const [preview, setPreview] = useState<string | null>(null);
  const isMobile = isMobileApp();

  const handleTakePhoto = async () => {
    clearError();
    const photo = await takePhoto();
    if (photo && photo.blob && photo.webPath) {
      setPreview(photo.webPath);
      onPhotoCapture(photo.blob, photo.webPath);
      toast.success('Foto capturada com sucesso!');
    } else if (error) {
      toast.error(error);
    }
  };

  const handlePickPhoto = async () => {
    clearError();
    const photo = await pickPhoto();
    if (photo && photo.blob && photo.webPath) {
      setPreview(photo.webPath);
      onPhotoCapture(photo.blob, photo.webPath);
      toast.success('Foto selecionada com sucesso!');
    } else if (error) {
      toast.error(error);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = event.target?.result as string;
        setPreview(preview);
        onPhotoCapture(file, preview);
        toast.success('Foto selecionada com sucesso!');
      };
      reader.readAsDataURL(file);
    }
  };

  const clearPreview = () => {
    setPreview(null);
  };

  return (
    <div className="space-y-3">
      {showLabel && (
        <label className="block text-sm font-medium text-gray-700">
          Capturar Foto
        </label>
      )}

      {/* Preview da foto */}
      {preview && (
        <div className="relative w-full h-48 rounded-lg overflow-hidden bg-gray-100">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            onClick={clearPreview}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
            disabled={isLoading}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Botões de ação */}
      <div className="flex gap-2 flex-wrap">
        {isMobile ? (
          <>
            {/* Mobile: Câmera e Galeria */}
            <Button
              onClick={handleTakePhoto}
              disabled={disabled || isLoading}
              variant="outline"
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Capturando...
                </>
              ) : (
                <>
                  <Camera className="mr-2 h-4 w-4" />
                  Câmera
                </>
              )}
            </Button>

            <Button
              onClick={handlePickPhoto}
              disabled={disabled || isLoading}
              variant="outline"
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Selecionando...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Galeria
                </>
              )}
            </Button>
          </>
        ) : (
          <>
            {/* Web: Input file */}
            <label className="flex-1 cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                disabled={disabled || isLoading}
                className="hidden"
              />
              <div
                className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Selecionando...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Selecionar Foto
                  </>
                )}
              </div>
            </label>
          </>
        )}
      </div>

      {/* Mensagem de erro */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Informações */}
      <p className="text-xs text-gray-500">
        {isMobile
          ? 'Tire uma foto com a câmera ou selecione da galeria'
          : 'Selecione uma foto do seu computador'}
      </p>
    </div>
  );
};

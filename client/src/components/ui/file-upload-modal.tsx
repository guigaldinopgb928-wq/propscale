import { useState } from "react";
import { FileUpload } from "./file-upload";
import { CameraUpload } from "@/components/CameraUpload";
import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilesAnalyzed: (data: {
    type: "property" | "whatsapp";
    url: string;
    analysis: string;
  }) => void;
  uploadType: "property" | "whatsapp";
}

export function FileUploadModal({
  isOpen,
  onClose,
  onFilesAnalyzed,
  uploadType,
}: FileUploadModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use appropriate mutation based on upload type
  const analyzePropertyMutation = trpc.upload.analyzePropertyImage.useMutation();
  const analyzeWhatsAppMutation = trpc.upload.analyzeWhatsAppScreenshot.useMutation();

  const handleFilesSelected = (files: File[]) => {
    setSelectedFiles(files);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) {
      setError("Selecione pelo menos um arquivo");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      for (const file of selectedFiles) {
        // Read file as base64
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64 = (e.target?.result as string).split(",")[1];

          try {
            if (uploadType === "property") {
              const result = await analyzePropertyMutation.mutateAsync({
                fileName: file.name,
                fileData: base64,
                mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
                propertyContext: "Propriedade para análise de marketing",
              });

              onFilesAnalyzed({
                type: "property",
                url: result.imageUrl,
                analysis: result.analysis,
              });
            } else {
              const result = await analyzeWhatsAppMutation.mutateAsync({
                fileName: file.name,
                fileData: base64,
                mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
              });

              onFilesAnalyzed({
                type: "whatsapp",
                url: result.screenshotUrl,
                analysis: result.analysis,
              });
            }

            setIsAnalyzing(false);
            onClose();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Erro ao analisar arquivo"
            );
            setIsAnalyzing(false);
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao processar arquivo");
      setIsAnalyzing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-black/10 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-black">
            {uploadType === "property"
              ? "Enviar Foto da Propriedade"
              : "Enviar Screenshot do WhatsApp"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-black/5 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-black/60" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <CameraUpload
              onPhotoCapture={(blob) => handleFilesSelected([new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' })])}
              disabled={isAnalyzing}
              showLabel={true}
            />
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ou</span>
              </div>
            </div>
          </div>
          <FileUpload
            onFilesSelected={handleFilesSelected}
            maxFiles={1}
            maxSizeMB={10}
            acceptedTypes={["image/jpeg", "image/png", "image/webp"]}
            multiple={false}
            disabled={isAnalyzing}
          />

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              disabled={isAnalyzing}
              className={cn(
                "px-6 py-2 rounded-lg border border-black/20 font-medium transition-all",
                isAnalyzing
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-black/5 active:scale-95"
              )}
            >
              Cancelar
            </button>
            <button
              onClick={handleAnalyze}
              disabled={selectedFiles.length === 0 || isAnalyzing}
              className={cn(
                "px-6 py-2 rounded-lg font-medium transition-all flex items-center gap-2",
                selectedFiles.length > 0 && !isAnalyzing
                  ? "bg-black text-white hover:bg-black/90 active:scale-95"
                  : "bg-black/10 text-black/40 cursor-not-allowed"
              )}
            >
              {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              {isAnalyzing ? "Analisando..." : "Analisar com IA"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Camera, Upload, X } from "lucide-react";

interface PropertyCameraProps {
  onImageCapture: (file: File, preview: string) => void;
  isLoading?: boolean;
}

export function PropertyCamera({ onImageCapture, isLoading = false }: PropertyCameraProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
        setPreview(preview);
        setFileName(file.name);
        onImageCapture(file, preview);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Erro ao acessar câmera:", err);
      alert("Não foi possível acessar a câmera. Verifique as permissões.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);

        canvasRef.current.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `property-${Date.now()}.jpg`, { type: "image/jpeg" });
            const reader = new FileReader();
            reader.onload = (e) => {
              const preview = e.target?.result as string;
              setPreview(preview);
              setFileName(file.name);
              onImageCapture(file, preview);
              stopCamera();
            };
            reader.readAsDataURL(file);
          }
        });
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      setIsCameraActive(false);
    }
  };

  const clearImage = () => {
    setPreview(null);
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className="w-full p-6 space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Capturar Imóvel</h3>
        <p className="text-sm text-gray-600">
          Fotografe ou faça upload de uma imagem do imóvel para gerar uma oferta profissional
        </p>
      </div>

      {!preview ? (
        <div className="space-y-4">
          {!isCameraActive ? (
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={startCamera}
                disabled={isLoading}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Camera className="w-4 h-4" />
                Câmera
              </Button>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Upload className="w-4 h-4" />
                Upload
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full rounded-lg bg-black"
              />
              <div className="flex gap-2">
                <Button onClick={capturePhoto} className="flex-1">
                  Capturar Foto
                </Button>
                <Button onClick={stopCamera} variant="outline" className="flex-1">
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden">
            <img src={preview} alt="Property preview" className="w-full h-64 object-cover" />
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-sm text-gray-600">
            <p className="font-medium">Arquivo: {fileName}</p>
          </div>
          <Button
            onClick={clearImage}
            variant="outline"
            className="w-full"
            disabled={isLoading}
          >
            Trocar Imagem
          </Button>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </Card>
  );
}

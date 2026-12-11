import { useState, useCallback } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';


export interface CameraPhoto {
  path?: string;
  webPath?: string;
  format: string;
  blob?: Blob;
  base64?: string;
}

export interface UseCameraReturn {
  takePhoto: () => Promise<CameraPhoto | null>;
  pickPhoto: () => Promise<CameraPhoto | null>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/**
 * Hook para integração com câmera nativa do Capacitor
 * Permite capturar fotos ou selecionar da galeria
 */
export const useCamera = (): UseCameraReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const takePhoto = useCallback(async (): Promise<CameraPhoto | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
        width: 1920,
        height: 1440,
        correctOrientation: true,
      });

      if (!image.webPath) {
        throw new Error('Falha ao capturar foto');
      }

      // Converter para Blob para upload
      const response = await fetch(image.webPath);
      const blob = await response.blob();

      return {
        webPath: image.webPath,
        format: image.format,
        blob,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao capturar foto';
      setError(message);
      console.error('Camera error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const pickPhoto = useCallback(async (): Promise<CameraPhoto | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
        width: 1920,
        height: 1440,
        correctOrientation: true,
      });

      if (!image.webPath) {
        throw new Error('Falha ao selecionar foto');
      }

      // Converter para Blob para upload
      const response = await fetch(image.webPath);
      const blob = await response.blob();

      return {
        webPath: image.webPath,
        format: image.format,
        blob,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao selecionar foto';
      setError(message);
      console.error('Gallery error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    takePhoto,
    pickPhoto,
    isLoading,
    error,
    clearError,
  };
};

/**
 * Verifica se está rodando em plataforma mobile (Capacitor)
 */
export const isMobileApp = (): boolean => {
  return typeof window !== 'undefined' && (window as any).Capacitor !== undefined;
};

/**
 * Converte Blob para base64
 */
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

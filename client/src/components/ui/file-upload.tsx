import { useCallback, useRef, useState } from "react";
import { Upload, X, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  multiple?: boolean;
  disabled?: boolean;
}

interface UploadedFile {
  file: File;
  preview?: string;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

export function FileUpload({
  onFilesSelected,
  maxFiles = 5,
  maxSizeMB = 10,
  acceptedTypes = ["image/jpeg", "image/png", "image/webp"],
  multiple = true,
  disabled = false,
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      return `Tipo de arquivo não suportado. Aceitos: ${acceptedTypes.join(", ")}`;
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      return `Arquivo muito grande. Máximo: ${maxSizeMB}MB`;
    }

    return null;
  };

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      const newFiles: UploadedFile[] = [];
      const validFiles: File[] = [];

      Array.from(files).forEach((file) => {
        const error = validateFile(file);

        if (error) {
          newFiles.push({
            file,
            status: "error",
            error,
          });
        } else {
          // Create preview for images
          const reader = new FileReader();
          reader.onload = (e) => {
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.file === file ? { ...f, preview: e.target?.result as string } : f
              )
            );
          };
          reader.readAsDataURL(file);

          newFiles.push({
            file,
            status: "pending",
          });
          validFiles.push(file);
        }
      });

      // Check max files limit
      const totalFiles = uploadedFiles.length + newFiles.length;
      if (totalFiles > maxFiles) {
        newFiles.splice(maxFiles - uploadedFiles.length);
      }

      setUploadedFiles((prev) => [...prev, ...newFiles]);

      // Notify parent with valid files
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    },
    [uploadedFiles.length, maxFiles, acceptedTypes, maxSizeMB, onFilesSelected]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (!disabled) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const triggerFileInput = () => {
    inputRef.current?.click();
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={!disabled ? triggerFileInput : undefined}
        className={cn(
          "relative rounded-lg border-2 border-dashed p-8 text-center transition-all",
          isDragging
            ? "border-black/60 bg-black/5"
            : "border-black/20 bg-white hover:border-black/40",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(",")}
          onChange={handleInputChange}
          disabled={disabled}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3">
          <Upload className="w-8 h-8 text-black/60" />
          <div>
            <p className="text-sm font-medium text-black">
              Arraste arquivos aqui ou clique para selecionar
            </p>
            <p className="text-xs text-black/60 mt-1">
              Máximo {maxFiles} arquivos, {maxSizeMB}MB cada
            </p>
          </div>
        </div>
      </div>

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-black">
            Arquivos selecionados ({uploadedFiles.length}/{maxFiles})
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {uploadedFiles.map((uploadedFile, index) => (
              <div
                key={index}
                className={cn(
                  "relative rounded-lg overflow-hidden border border-black/10",
                  uploadedFile.status === "error" && "border-red-300 bg-red-50"
                )}
              >
                {/* Preview */}
                {uploadedFile.preview && uploadedFile.status !== "error" && (
                  <img
                    src={uploadedFile.preview}
                    alt={uploadedFile.file.name}
                    className="w-full h-24 object-cover"
                  />
                )}

                {uploadedFile.status === "error" && (
                  <div className="w-full h-24 bg-red-50 flex items-center justify-center p-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                )}

                {/* Status Indicator */}
                <div className="absolute top-1 right-1">
                  {uploadedFile.status === "success" && (
                    <CheckCircle2 className="w-5 h-5 text-green-600 bg-white rounded-full" />
                  )}
                  {uploadedFile.status === "error" && (
                    <AlertCircle className="w-5 h-5 text-red-600 bg-white rounded-full" />
                  )}
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFile(index)}
                  className="absolute bottom-1 right-1 p-1 bg-black/80 hover:bg-black text-white rounded transition-colors"
                  title="Remover arquivo"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* File Info */}
                <div className="absolute inset-0 bg-black/0 hover:bg-black/60 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                  <div className="text-white text-center px-2">
                    <p className="text-xs font-medium truncate">
                      {uploadedFile.file.name}
                    </p>
                    <p className="text-xs text-white/80">
                      {(uploadedFile.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                {/* Error Message */}
                {uploadedFile.error && (
                  <div className="absolute inset-0 bg-red-50/95 flex items-center justify-center p-2">
                    <p className="text-xs text-red-700 text-center">
                      {uploadedFile.error}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Text */}
      <p className="text-xs text-black/60">
        Formatos aceitos: JPEG, PNG, WebP. Use imagens de alta qualidade para melhor análise da IA.
      </p>
    </div>
  );
}

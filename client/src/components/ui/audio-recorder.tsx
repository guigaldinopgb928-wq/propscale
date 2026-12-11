import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AudioRecorderProps {
  onTranscription: (text: string) => void;
  isLoading?: boolean;
}

export function AudioRecorder({ onTranscription, isLoading = false }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        await transcribeAudio(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Gravação iniciada");
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error("Erro ao acessar microfone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success("Gravação finalizada");
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    try {
      // TODO: Implement transcription via tRPC
      // For now, just show a placeholder
      toast.success("Áudio gravado com sucesso!");
      onTranscription("Transcrição do áudio será adicionada aqui");
    } catch (error) {
      console.error("Transcription error:", error);
      toast.error("Erro ao transcrever áudio");
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="flex gap-2">
      {!isRecording ? (
        <Button
          onClick={startRecording}
          disabled={isLoading || isTranscribing}
          variant="outline"
          className="gap-2"
        >
          <Mic className="w-4 h-4" />
          Gravar
        </Button>
      ) : (
        <Button
          onClick={stopRecording}
          variant="destructive"
          className="gap-2 animate-pulse"
        >
          <Square className="w-4 h-4" />
          Parar
        </Button>
      )}
      {isTranscribing && (
        <Button disabled variant="outline" className="gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Transcrevendo...
        </Button>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

interface FeedbackButtonsProps {
  messageId: string;
  mode: string;
  responseContent?: string;
  userMessage?: string;
  responseTime?: number;
  confidence?: number;
  conversationId?: number;
  onFeedbackSubmitted?: (rating: "positive" | "negative") => void;
}

export function FeedbackButtons({
  messageId,
  mode,
  responseContent,
  userMessage,
  responseTime,
  confidence,
  conversationId,
  onFeedbackSubmitted,
}: FeedbackButtonsProps) {
  const [selectedRating, setSelectedRating] = useState<"positive" | "negative" | null>(null);
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitFeedback = trpc.feedback.submitFeedback.useMutation({
    onSuccess: () => {
      setSelectedRating(null);
      setComment("");
      setShowComment(false);
      onFeedbackSubmitted?.(selectedRating || "positive");
    },
  });

  const handleRating = async (rating: "positive" | "negative") => {
    setSelectedRating(rating);
    setIsSubmitting(true);

    try {
      await submitFeedback.mutateAsync({
        messageId,
        mode,
        rating,
        comment: comment || undefined,
        responseContent,
        userMessage,
        responseTime,
        confidence,
        conversationId,
      });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 mt-2">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Útil?</span>
        <Button
          variant={selectedRating === "positive" ? "default" : "outline"}
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => handleRating("positive")}
          disabled={isSubmitting || selectedRating !== null}
          title="Sim, foi útil"
        >
          <ThumbsUp className="h-4 w-4" />
        </Button>
        <Button
          variant={selectedRating === "negative" ? "destructive" : "outline"}
          size="sm"
          className="h-7 w-7 p-0"
          onClick={() => handleRating("negative")}
          disabled={isSubmitting || selectedRating !== null}
          title="Não foi útil"
        >
          <ThumbsDown className="h-4 w-4" />
        </Button>
        {selectedRating && (
          <span className="text-xs text-muted-foreground ml-2">
            {selectedRating === "positive" ? "✓ Obrigado!" : "✓ Anotado"}
          </span>
        )}
      </div>

      {selectedRating === "negative" && !comment && (
        <div className="text-xs text-muted-foreground">
          <button
            onClick={() => setShowComment(!showComment)}
            className="text-primary hover:underline"
          >
            Deixar comentário (opcional)
          </button>
        </div>
      )}

      {showComment && (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="O que poderia melhorar?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="text-xs flex-1 px-2 py-1 border rounded bg-background"
            maxLength={200}
          />
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-xs"
            onClick={() => handleRating("negative")}
            disabled={isSubmitting}
          >
            Enviar
          </Button>
        </div>
      )}
    </div>
  );
}

/**
 * Inline feedback buttons for messages
 * Compact version for chat messages
 */
export function InlineFeedbackButtons({
  messageId,
  mode,
  responseContent,
  userMessage,
  responseTime,
  confidence,
  conversationId,
  onFeedbackSubmitted,
}: FeedbackButtonsProps) {
  const [selectedRating, setSelectedRating] = useState<"positive" | "negative" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitFeedback = trpc.feedback.submitFeedback.useMutation({
    onSuccess: () => {
      setSelectedRating(null);
      onFeedbackSubmitted?.(selectedRating || "positive");
    },
  });

  const handleRating = async (rating: "positive" | "negative") => {
    setSelectedRating(rating);
    setIsSubmitting(true);

    try {
      await submitFeedback.mutateAsync({
        messageId,
        mode,
        rating,
        responseContent,
        userMessage,
        responseTime,
        confidence,
        conversationId,
      });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant={selectedRating === "positive" ? "default" : "ghost"}
        size="sm"
        className="h-6 w-6 p-0"
        onClick={() => handleRating("positive")}
        disabled={isSubmitting || selectedRating !== null}
        title="Útil"
      >
        <ThumbsUp className="h-3 w-3" />
      </Button>
      <Button
        variant={selectedRating === "negative" ? "destructive" : "ghost"}
        size="sm"
        className="h-6 w-6 p-0"
        onClick={() => handleRating("negative")}
        disabled={isSubmitting || selectedRating !== null}
        title="Não útil"
      >
        <ThumbsDown className="h-3 w-3" />
      </Button>
    </div>
  );
}

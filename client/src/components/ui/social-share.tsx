import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { toast } from "sonner";

interface SocialShareProps {
  title: string;
  content: string;
  url?: string;
}

export function SocialShare({ title, content, url = window.location.href }: SocialShareProps) {
  const shareText = `${title}\n\n${content}`;

  const handleShare = (platform: "whatsapp" | "facebook" | "twitter" | "instagram") => {
    const shareUrls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(shareText)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
      instagram: `https://instagram.com`,
    };

    const shareUrl = shareUrls[platform];
    if (shareUrl) {
      if (platform === "instagram") {
        toast.info("Copie o conteúdo e compartilhe no Instagram");
        navigator.clipboard.writeText(shareText);
      } else {
        window.open(shareUrl, "_blank", "width=600,height=400");
        toast.success(`Compartilhado no ${platform}!`);
      }
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        onClick={() => handleShare("whatsapp")}
        variant="outline"
        size="sm"
        title="Compartilhar no WhatsApp"
        className="gap-2"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </Button>
      <Button
        onClick={() => handleShare("facebook")}
        variant="outline"
        size="sm"
        title="Compartilhar no Facebook"
        className="gap-2"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">Facebook</span>
      </Button>
      <Button
        onClick={() => handleShare("twitter")}
        variant="outline"
        size="sm"
        title="Compartilhar no Twitter"
        className="gap-2"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">Twitter</span>
      </Button>
      <Button
        onClick={() => handleShare("instagram")}
        variant="outline"
        size="sm"
        title="Compartilhar no Instagram"
        className="gap-2"
      >
        <Share2 className="w-4 h-4" />
        <span className="hidden sm:inline">Instagram</span>
      </Button>
    </div>
  );
}

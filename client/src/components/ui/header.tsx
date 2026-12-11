import { Link } from "wouter";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  showMenuButton?: boolean;
  onMenuClick?: () => void;
}

export function Header({ showMenuButton = false, onMenuClick }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo and Name */}
        <Link href="/">
          <a className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663386264761/4RuVu6ipngqV6PcpwK86Jh/ChatGPT_Image_18_de_mar._de_2026__22_14_31-removebg-preview_3ee708d5.png"
              alt="PropScale Logo"
              className="w-10 h-10 object-contain"
            />
            <span className="text-xl font-bold text-black">PropScale</span>
          </a>
        </Link>

        {/* Menu Button */}
        {showMenuButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="text-black hover:bg-black/5"
          >
            <Menu className="w-6 h-6" />
          </Button>
        )}
      </div>
    </header>
  );
}

import React from 'react';
import { useLocation } from 'wouter';
import { Home, Search, History, User, Settings, LogOut, LayoutDashboard, FileText, Activity, Trello } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from '@/_core/hooks/useAuth';

interface ChatNavigationProps {
  onHistoryClick?: () => void;
  showHistoryButton?: boolean;
}

export function ChatNavigation({ onHistoryClick, showHistoryButton = true }: ChatNavigationProps) {
  const [, navigate] = useLocation();
  const { logout, user } = useAuth();
  const [hovered, setHovered] = React.useState<string | null>(null);

  const navigationItems = [
    {
      id: 'home',
      icon: Home,
      label: 'Início',
      onClick: () => navigate('/'),
    },
    {
      id: 'search',
      icon: Search,
      label: 'Buscar',
      onClick: () => alert('Busca em desenvolvimento'),
    },
    ...(showHistoryButton ? [{
      id: 'history',
      icon: History,
      label: 'Histórico',
      onClick: onHistoryClick || (() => {}),
    }] : []),
    {
      id: 'profile',
      icon: User,
      label: 'Perfil',
      onClick: () => navigate('/profile'),
    },
    {
      id: 'settings',
      icon: Settings,
      label: 'Configurações',
      onClick: () => navigate('/settings'),
    },
    {
      id: 'kanban',
      icon: Trello,
      label: 'Kanban',
      onClick: () => navigate('/kanban'),
    },
    ...(user?.role === 'admin' ? [{
      id: 'admin-dashboard',
      icon: LayoutDashboard,
      label: 'Painel Admin',
      onClick: () => navigate('/admin-dashboard'),
    }, {
      id: 'audit-logs',
      icon: FileText,
      label: 'Logs de Auditoria',
      onClick: () => navigate('/audit-logs'),
    }, {
      id: 'server-monitor',
      icon: Activity,
      label: 'Monitor do Servidor',
      onClick: () => navigate('/server-monitor'),
    }] : []),
    {
      id: 'logout',
      icon: LogOut,
      label: 'Sair',
      onClick: async () => {
        await logout();
        navigate('/');
      },
    },
  ];

  return (
    <TooltipProvider delayDuration={100}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 p-3 rounded-3xl bg-white/80 dark:bg-black/80 backdrop-blur-xl shadow-lg border border-black/10 dark:border-white/10"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <motion.button
                  onClick={item.onClick}
                  onMouseEnter={() => setHovered(item.id)}
                  onMouseLeave={() => setHovered(null)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative flex items-center justify-center p-3 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                >
                  {/* Morphic glass bubble on hover */}
                  <AnimatePresence>
                    {hovered === item.id && (
                      <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1.4, opacity: 1 }}
                        exit={{ scale: 0.6, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400/30 to-purple-400/30 blur-md -z-10"
                      />
                    )}
                  </AnimatePresence>
                  
                  <Icon className="w-5 h-5 text-black dark:text-white relative z-10" />
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-black text-white border-0">
                {item.label}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </motion.div>
    </TooltipProvider>
  );
}

import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Menu, X, History, Trello, Settings } from "lucide-react";
import RuixenMoonChat from "@/components/ui/ruixen-moon-chat";
import { ConversationHistory } from "@/components/ConversationHistory";
import { ChatNavigation } from "@/components/ChatNavigation";
import { SettingsModal } from "@/components/SettingsModal";
import { NotificationCenter } from "@/components/NotificationCenter";
import { useAuth } from "@/_core/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Chat Page - Real Estate SaaS
 * 
 * Features:
 * - RuixenMoonChat with beautiful background
 * - Conversation history modal (appears on button click)
 * - Menu button to access dashboard
 * - Resume previous conversations
 * - Professional black & white color scheme
 */
export default function Chat() {
  const [, navigate] = useLocation();
  const { user, loading } = useAuth();
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedConversationId, setSelectedConversationId] = useState<number | undefined>();

  // Redirect to onboarding if not completed
  useEffect(() => {
    if (!loading && user && !user.onboardingCompleted) {
      navigate("/onboarding");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  const handleHistoryClick = () => {
    setShowHistoryModal(!showHistoryModal);
  };

  const handleMenuClick = () => {
    navigate("/dashboard");
  };

  const handleKanbanClick = () => {
    navigate("/kanban");
  };

  const handleSelectConversation = (conversationId: number) => {
    setSelectedConversationId(conversationId);
    setShowHistoryModal(false);
    // In a real implementation, this would load the conversation messages
    // into the chat component
  };

  const handleNewConversation = () => {
    setSelectedConversationId(undefined);
    setShowHistoryModal(false);
    // Clear chat and start fresh
  };

  return (
    <main className="min-h-screen w-full bg-white text-white relative">
      {/* Header */}
      <header className="fixed top-0 right-0 left-0 z-40 bg-white border-b border-black/10">
        <div className="px-4 py-4 flex items-center justify-between max-w-full">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="https://d2xsxph8kpxj0f.cloudfront.net/310519663386264761/4RuVu6ipngqV6PcpwK86Jh/ChatGPT_Image_18_de_mar._de_2026__22_14_31-removebg-preview_3ee708d5.png"
              alt="PropScale Logo"
              className="w-10 h-10 object-contain"
            />
            <span className="text-xl font-bold text-black">PropScale</span>
          </Link>
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <button
              onClick={() => setShowHistoryModal(!showHistoryModal)}
              className="p-3 hover:bg-black/5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
              aria-label="Toggle history"
              title="Histórico de conversas"
            >
              <History className="w-6 h-6 text-black" />
            </button>
            <button
              onClick={handleKanbanClick}
              className="p-3 hover:bg-black/5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
              aria-label="Kanban Board"
              title="Kanban Board"
            >
              <Trello className="w-6 h-6 text-black" />
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-3 hover:bg-black/5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
              aria-label="Settings"
              title="Configurações"
            >
              <Settings className="w-6 h-6 text-black" />
            </button>
            <button
              onClick={handleMenuClick}
              className="p-3 hover:bg-black/5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
              aria-label="Menu"
              title="Menu"
            >
              <Menu className="w-6 h-6 text-black" />
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* DockMorph Navigation */}
      <ChatNavigation 
        onHistoryClick={handleHistoryClick}
        showHistoryButton={true}
      />

      {/* History Modal */}
      <AnimatePresence>
        {showHistoryModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistoryModal(false)}
              className="fixed inset-0 bg-black/50 z-40 pt-20"
            />
            
            {/* Modal */}
            <motion.div
              initial={{ x: -400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -400, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-20 h-[calc(100vh-80px)] w-80 bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 z-50 flex flex-col shadow-xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                <h2 className="text-lg font-bold text-black dark:text-white">Histórico</h2>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-all"
                >
                  <X className="w-5 h-5 text-black dark:text-white" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <ConversationHistory
                  onSelectConversation={handleSelectConversation}
                  onNewConversation={handleNewConversation}
                  selectedConversationId={selectedConversationId}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Chat Component */}
      <div className="pt-20 min-h-screen">
        <RuixenMoonChat />
      </div>
    </main>
  );
}

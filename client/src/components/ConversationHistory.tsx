import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MessageSquare,
  Trash2,
  Search,
  Clock,
  ChevronDown,
  Plus,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface ConversationHistoryProps {
  onSelectConversation?: (conversationId: number) => void;
  onNewConversation?: () => void;
  selectedConversationId?: number;
}

export function ConversationHistory({
  onSelectConversation,
  onNewConversation,
  selectedConversationId,
}: ConversationHistoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);

  const utils = trpc.useUtils();

  // Fetch conversations
  const { data: conversations, isLoading } = trpc.conversations.list.useQuery();

  // Delete conversation mutation
  const deleteConversationMutation = trpc.conversations.delete.useMutation({
    onSuccess: () => {
      utils.conversations.list.invalidate();
    },
  });

  // Search conversations (not used in this component, but available if needed)
  // const searchMutation = trpc.conversations.search.useMutation();

  // Filter conversations based on search
  const filteredConversations = useMemo(() => {
    if (!conversations) return [];

    if (!searchQuery.trim()) {
      return conversations;
    }

    return conversations.filter((conv) =>
      conv.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

  // Group conversations by date
  const groupedConversations = useMemo(() => {
    if (!filteredConversations) return {};

    const groups: Record<string, typeof filteredConversations> = {
      today: [],
      yesterday: [],
      week: [],
      older: [],
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    filteredConversations.forEach((conv) => {
      const convDate = new Date(conv.lastAccessedAt);
      const convDateOnly = new Date(
        convDate.getFullYear(),
        convDate.getMonth(),
        convDate.getDate()
      );

      if (convDateOnly.getTime() === today.getTime()) {
        groups.today.push(conv);
      } else if (convDateOnly.getTime() === yesterday.getTime()) {
        groups.yesterday.push(conv);
      } else if (convDate > weekAgo) {
        groups.week.push(conv);
      } else {
        groups.older.push(conv);
      }
    });

    return groups;
  }, [filteredConversations]);

  const handleDelete = (conversationId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Tem certeza que deseja deletar esta conversa?")) {
      deleteConversationMutation.mutate({ id: conversationId });
    }
  };

  const ConversationItem = ({
    id,
    title,
    flowType,
    lastAccessedAt,
  }: {
    id: number;
    title: string;
    flowType: string;
    lastAccessedAt: Date;
  }) => (
    <button
      onClick={() => onSelectConversation?.(id)}
      className={cn(
        "w-full text-left px-3 py-2 rounded-lg transition-all duration-200 group",
        "hover:bg-gray-100 dark:hover:bg-gray-800",
        selectedConversationId === id && "bg-black text-white dark:bg-white dark:text-black"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{title}</p>
          <p className={cn(
            "text-xs truncate",
            selectedConversationId === id
              ? "text-white/70 dark:text-black/70"
              : "text-gray-500 dark:text-gray-400"
          )}>
            {flowType}
          </p>
        </div>
        <button
          onClick={(e) => handleDelete(id, e)}
          className={cn(
            "p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity",
            selectedConversationId === id
              ? "hover:bg-white/20 dark:hover:bg-black/20"
              : "hover:bg-gray-200 dark:hover:bg-gray-700"
          )}
          title="Deletar conversa"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <p className={cn(
        "text-xs mt-1",
        selectedConversationId === id
          ? "text-white/60 dark:text-black/60"
          : "text-gray-400 dark:text-gray-500"
      )}>
        {formatDistanceToNow(new Date(lastAccessedAt), {
          addSuffix: true,
          locale: ptBR,
        })}
      </p>
    </button>
  );

  const GroupSection = ({
    title,
    conversations: convs,
  }: {
    title: string;
    conversations: typeof filteredConversations;
  }) => {
    if (convs.length === 0) return null;

    return (
      <div className="mb-4">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-2 uppercase">
          {title}
        </h3>
        <div className="space-y-1">
          {convs.map((conv) => (
            <ConversationItem key={conv.id} {...conv} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-black dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Histórico
          </h2>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <ChevronDown
              className={cn(
                "w-5 h-5 transition-transform",
                !isExpanded && "-rotate-90"
              )}
            />
          </button>
        </div>

        {/* New Conversation Button */}
        <Button
          onClick={onNewConversation}
          className="w-full bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90 flex items-center justify-center gap-2"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          Nova Conversa
        </Button>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar conversas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 text-sm"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                <p className="text-sm">Carregando conversas...</p>
              </div>
            ) : filteredConversations && filteredConversations.length > 0 ? (
              <div className="p-4">
                {groupedConversations.today.length > 0 && (
                  <GroupSection
                    title="Hoje"
                    conversations={groupedConversations.today}
                  />
                )}
                {groupedConversations.yesterday.length > 0 && (
                  <GroupSection
                    title="Ontem"
                    conversations={groupedConversations.yesterday}
                  />
                )}
                {groupedConversations.week.length > 0 && (
                  <GroupSection
                    title="Última Semana"
                    conversations={groupedConversations.week}
                  />
                )}
                {groupedConversations.older.length > 0 && (
                  <GroupSection
                    title="Mais Antigos"
                    conversations={groupedConversations.older}
                  />
                )}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma conversa encontrada</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

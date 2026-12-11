/**
 * Hook for mode-aware chat integration
 * 
 * Manages chat state with mode detection and specialized prompts
 */

import { useState, useCallback, useRef } from "react";
import { trpc } from "@/lib/trpc";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ModeAwareChatState {
  messages: ChatMessage[];
  currentMode: string | null;
  isLoading: boolean;
  error: string | null;
  warnings: string[];
  prohibitedQuestions: string[];
}

export function useModeAwareChat(forceMode?: string) {
  const [state, setState] = useState<ModeAwareChatState>({
    messages: [],
    currentMode: forceMode || null,
    isLoading: false,
    error: null,
    warnings: [],
    prohibitedQuestions: [],
  });

  const sendMessageMutation = trpc.modeAwareChat.sendMessage.useMutation();

  /**
   * Send a message with mode detection
   */
  const sendMessage = useCallback(
    async (userMessage: string) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Add user message to state
        const newMessages: ChatMessage[] = [
          ...state.messages,
          { role: "user", content: userMessage },
        ];

        // Send to backend
        const response = await sendMessageMutation.mutateAsync({
          messages: newMessages,
          forceMode: forceMode as any,
        });

        if (response.success) {
          // Add assistant response
          const updatedMessages: ChatMessage[] = [
            ...newMessages,
            { role: "assistant", content: response.message },
          ];

          setState((prev) => ({
            ...prev,
            messages: updatedMessages,
            currentMode: response.mode,
            warnings: response.warnings || [],
            prohibitedQuestions: response.prohibitedQuestions || [],
            isLoading: false,
          }));

          return response;
        } else {
          throw new Error(response.message || "Erro ao enviar mensagem");
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        throw error;
      }
    },
    [state.messages, forceMode, sendMessageMutation]
  );

  /**
   * Get initial questions for a specific mode
   */
  const getInitialQuestions = useCallback(
    async (mode: string) => {
      try {
        // Fetch initial questions from the query endpoint
        const response = await fetch("/api/trpc/modeAwareChat.getInitialQuestions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ mode }),
        }).then((r) => r.json());

        if (response.result?.data?.success) {
          setState((prev) => ({
            ...prev,
            currentMode: mode,
          }));
          return response.result.data.questions;
        }
        return [];
      } catch (error) {
        console.error("Error getting initial questions:", error);
        return [];
      }
    },
    []
  );

  /**
   * Clear chat history
   */
  const clearHistory = useCallback(() => {
    setState({
      messages: [],
      currentMode: forceMode || null,
      isLoading: false,
      error: null,
      warnings: [],
      prohibitedQuestions: [],
    });
  }, [forceMode]);

  /**
   * Add system message
   */
  const addSystemMessage = useCallback((content: string) => {
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, { role: "system", content }],
    }));
  }, []);

  /**
   * Set current mode
   */
  const setCurrentMode = useCallback((mode: string | null) => {
    setState((prev) => ({
      ...prev,
      currentMode: mode,
    }));
  }, []);

  return {
    ...state,
    sendMessage,
    getInitialQuestions,
    clearHistory,
    addSystemMessage,
    setCurrentMode,
    isLoading: state.isLoading || sendMessageMutation.isPending,
  };
}

/**
 * Hook to manage multiple mode-aware chats
 */
export function useMultiModeChat() {
  const chatsRef = useRef<Record<string, ModeAwareChatState>>({});
  const [activeChat, setActiveChat] = useState<string | null>(null);

  const createChat = useCallback((chatId: string, mode?: string) => {
    chatsRef.current[chatId] = {
      messages: [],
      currentMode: mode || null,
      isLoading: false,
      error: null,
      warnings: [],
      prohibitedQuestions: [],
    };
    setActiveChat(chatId);
  }, []);

  const deleteChat = useCallback((chatId: string) => {
    delete chatsRef.current[chatId];
    if (activeChat === chatId) {
      const remainingChats = Object.keys(chatsRef.current);
      setActiveChat(remainingChats.length > 0 ? remainingChats[0] : null);
    }
  }, [activeChat]);

  const getChat = useCallback((chatId: string) => {
    return chatsRef.current[chatId] || null;
  }, []);

  const updateChat = useCallback((chatId: string, updates: Partial<ModeAwareChatState>) => {
    if (chatsRef.current[chatId]) {
      chatsRef.current[chatId] = {
        ...chatsRef.current[chatId],
        ...updates,
      };
    }
  }, []);

  return {
    chats: chatsRef.current,
    activeChat,
    setActiveChat,
    createChat,
    deleteChat,
    getChat,
    updateChat,
  };
}

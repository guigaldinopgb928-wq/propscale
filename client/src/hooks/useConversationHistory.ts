import { useState, useEffect } from 'react';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  metadata?: {
    action?: string;
    flowType?: string;
    data?: Record<string, any>;
  };
}

export interface ConversationContext {
  flowType?: string;
  step?: number;
  data?: Record<string, any>;
}

const STORAGE_KEY = 'propscale_conversation_history';
const CONTEXT_KEY = 'propscale_conversation_context';

export function useConversationHistory() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [context, setContext] = useState<ConversationContext>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem(STORAGE_KEY);
      const savedContext = localStorage.getItem(CONTEXT_KEY);

      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      }
      if (savedContext) {
        setContext(JSON.parse(savedContext));
      }
    } catch (error) {
      console.error('Error loading conversation history:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      } catch (error) {
        console.error('Error saving messages:', error);
      }
    }
  }, [messages, isLoaded]);

  // Save context to localStorage whenever it changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CONTEXT_KEY, JSON.stringify(context));
      } catch (error) {
        console.error('Error saving context:', error);
      }
    }
  }, [context, isLoaded]);

  const addMessage = (
    role: 'user' | 'assistant',
    content: string,
    metadata?: Message['metadata']
  ) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role,
      content,
      timestamp: Date.now(),
      metadata,
    };

    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const updateContext = (newContext: Partial<ConversationContext>) => {
    setContext((prev) => ({
      ...prev,
      ...newContext,
    }));
  };

  const clearHistory = () => {
    setMessages([]);
    setContext({});
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CONTEXT_KEY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const getContextData = (key: string) => {
    return context.data?.[key];
  };

  const setContextData = (key: string, value: any) => {
    setContext((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        [key]: value,
      },
    }));
  };

  return {
    messages,
    context,
    isLoaded,
    addMessage,
    updateContext,
    clearHistory,
    getContextData,
    setContextData,
  };
}

/**
 * Mode-Aware Chat Service
 * 
 * Integrates mode detection and specialized prompts into the chat flow
 * Ensures each message uses the correct mode-specific prompt and validates responses
 */

import { invokeLLM } from "../_core/llm";
import { detectMode, getModePrompt, STAIRCASE_PROMPTS } from "../prompts/staircasePrompts";
import { validateStepResponse, buildContextAwarePrompt, type StaircaseContext } from "./contextPreservation";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ModeAwareChatRequest {
  messages: ChatMessage[];
  conversationId?: number;
  context?: StaircaseContext;
  currentStep?: string;
  forceMode?: keyof typeof STAIRCASE_PROMPTS;
}

export interface ModeAwareChatResponse {
  message: string;
  mode: keyof typeof STAIRCASE_PROMPTS | null;
  warnings: string[];
  context?: StaircaseContext;
  prohibitedQuestions?: string[];
}

/**
 * Process chat message with mode detection and specialized prompts
 */
export async function processModeAwareChat(
  request: ModeAwareChatRequest
): Promise<ModeAwareChatResponse> {
  const warnings: string[] = [];
  let detectedMode: keyof typeof STAIRCASE_PROMPTS | null = null;

  try {
    // Get the last user message
    const lastUserMessage = request.messages
      .filter((m) => m.role === "user")
      .pop();

    if (!lastUserMessage) {
      throw new Error("No user message found in conversation");
    }

    // Detect mode from user message or use forced mode
    if (request.forceMode) {
      detectedMode = request.forceMode;
    } else {
      detectedMode = detectMode(lastUserMessage.content);
    }

    // If no mode detected, use generic response
    if (!detectedMode) {
      return {
        message: "Desculpe, não consegui entender qual tipo de assistência você precisa. Você pode detalhar melhor?",
        mode: null,
        warnings: ["Modo não detectado"],
      };
    }

    // Get mode-specific prompt
    const modePrompt = getModePrompt(detectedMode);

    // Build context-aware system prompt
    const systemPrompt = buildContextAwarePrompt(
      modePrompt.systemPrompt,
      request.currentStep || detectedMode,
      request.context || {}
    );

    // Build messages for LLM with mode-specific system prompt
    const llmMessages: ChatMessage[] = [
      {
        role: "system",
        content: systemPrompt,
      },
      ...request.messages,
    ];

    // Call LLM with specialized prompt
    const response = await invokeLLM({
      messages: llmMessages.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      })),
    });

    const responseContent = response.choices?.[0]?.message?.content;
    const assistantMessage = typeof responseContent === "string" 
      ? responseContent 
      : "Desculpe, não consegui gerar uma resposta.";

    // Validate response for mode appropriateness
    const validation = validateStepResponse(detectedMode, assistantMessage);
    if (!validation.isValid) {
      warnings.push(...validation.warnings);
    }

    return {
      message: assistantMessage,
      mode: detectedMode,
      warnings,
      prohibitedQuestions: modePrompt.prohibitedQuestions,
    };
  } catch (error) {
    console.error("Error in mode-aware chat:", error);
    return {
      message: "Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.",
      mode: detectedMode,
      warnings: ["Erro ao processar chat"],
    };
  }
}

/**
 * Get initial questions for a specific mode
 */
export function getInitialQuestionsForMode(
  mode: keyof typeof STAIRCASE_PROMPTS
): string[] {
  const modePrompt = getModePrompt(mode);
  return modePrompt.initialQuestions;
}

/**
 * Get system prompt for a specific mode
 */
export function getSystemPromptForMode(
  mode: keyof typeof STAIRCASE_PROMPTS,
  context?: StaircaseContext
): string {
  const modePrompt = getModePrompt(mode);
  return buildContextAwarePrompt(modePrompt.systemPrompt, mode, context || {});
}

/**
 * Validate if a response matches the expected mode
 */
export function validateModeResponse(
  mode: keyof typeof STAIRCASE_PROMPTS,
  response: string
): { isValid: boolean; warnings: string[] } {
  return validateStepResponse(mode, response);
}

/**
 * Build a conversation with mode awareness
 */
export async function buildModeAwareConversation(
  userMessage: string,
  previousMessages: ChatMessage[] = [],
  context?: StaircaseContext,
  forceMode?: keyof typeof STAIRCASE_PROMPTS
): Promise<ModeAwareChatResponse> {
  const messages: ChatMessage[] = [
    ...previousMessages,
    {
      role: "user",
      content: userMessage,
    },
  ];

  return processModeAwareChat({
    messages,
    context,
    forceMode,
  });
}

/**
 * Stream mode-aware chat response (for real-time updates)
 */
export async function* streamModeAwareChat(
  request: ModeAwareChatRequest
): AsyncGenerator<string> {
  const warnings: string[] = [];
  let detectedMode: keyof typeof STAIRCASE_PROMPTS | null = null;

  try {
    // Get the last user message
    const lastUserMessage = request.messages
      .filter((m) => m.role === "user")
      .pop();

    if (!lastUserMessage) {
      throw new Error("No user message found in conversation");
    }

    // Detect mode
    if (request.forceMode) {
      detectedMode = request.forceMode;
    } else {
      detectedMode = detectMode(lastUserMessage.content);
    }

    if (!detectedMode) {
      yield "Desculpe, não consegui entender qual tipo de assistência você precisa.";
      return;
    }

    // Get mode-specific prompt
    const modePrompt = getModePrompt(detectedMode);
    const systemPrompt = buildContextAwarePrompt(
      modePrompt.systemPrompt,
      request.currentStep || detectedMode,
      request.context || {}
    );

    // Build messages for LLM
    const llmMessages: ChatMessage[] = [
      {
        role: "system",
        content: systemPrompt,
      },
      ...request.messages,
    ];

    // Call LLM
    const response = await invokeLLM({
      messages: llmMessages.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      })),
    });

    const responseContent = response.choices?.[0]?.message?.content;
    const assistantMessage = typeof responseContent === "string" 
      ? responseContent 
      : "Desculpe, não consegui gerar uma resposta.";

    // Yield the response in chunks for streaming effect
    for (const chunk of assistantMessage.split(" ")) {
      yield chunk + " ";
    }
  } catch (error) {
    console.error("Error in streaming mode-aware chat:", error);
    yield "Desculpe, ocorreu um erro ao processar sua mensagem.";
  }
}

/**
 * Get mode summary for UI display
 */
export function getModeSummary(mode: keyof typeof STAIRCASE_PROMPTS | null): string {
  if (!mode) return "Modo não detectado";

  const modeNames: Record<keyof typeof STAIRCASE_PROMPTS, string> = {
    destroyerOffer: "🎯 Oferta Destruidora",
    viralContent: "🔥 Conteúdo Viral",
    conversationAnalysis: "💬 Análise de Conversa",
    salesScript: "📋 Roteiro de Venda",
    dataAnalysis: "📊 Análise de Dados",
    proposal: "📄 Proposta",
  };

  return modeNames[mode] || "Modo desconhecido";
}

/**
 * Check if mode has changed in conversation
 */
export function hasModeChanged(
  previousMode: keyof typeof STAIRCASE_PROMPTS | null,
  currentMode: keyof typeof STAIRCASE_PROMPTS | null
): boolean {
  return previousMode !== currentMode;
}

/**
 * Get mode transition message
 */
export function getModeTransitionMessage(
  previousMode: keyof typeof STAIRCASE_PROMPTS | null,
  currentMode: keyof typeof STAIRCASE_PROMPTS | null
): string {
  if (!previousMode) {
    return `Iniciando: ${getModeSummary(currentMode)}`;
  }

  if (!currentMode) {
    return "Modo não detectado. Tente ser mais específico.";
  }

  if (previousMode === currentMode) {
    return `Continuando: ${getModeSummary(currentMode)}`;
  }

  return `Mudando para: ${getModeSummary(currentMode)} (anterior: ${getModeSummary(previousMode)})`;
}

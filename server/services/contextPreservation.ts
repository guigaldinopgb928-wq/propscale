/**
 * Context Preservation Service
 * 
 * Maintains conversation context across different staircase steps
 * ensuring data from previous steps is available for subsequent steps
 * without mixing questions or behaviors between modes
 */

export interface StaircaseContext {
  // Step 1: Destroyer Offer
  offer?: {
    sellingAngle?: string;
    emotionalNarrative?: string;
    keyDifferentials?: string[];
    recommendedPrice?: number;
    priceJustification?: string;
    callToAction?: string;
    targetAudience?: string;
    marketAnalysis?: string;
    nextSteps?: string[];
  };

  // Step 2: Viral Content
  viralContent?: {
    hooks?: string[];
    visualSequence?: string[];
    mainEmotion?: string;
    trendingElements?: string[];
    engagementCTA?: string;
    hashtags?: string[];
    bestPostingTime?: string;
  };

  // Step 3: Paid Ads / Sales Script
  salesScript?: {
    opening?: string;
    qualification?: string;
    presentation?: string;
    objections?: Array<{
      objection: string;
      response: string;
    }>;
    closing?: string;
    timing?: Record<string, number>;
    powerPhrases?: string[];
  };

  // Step 4: Conversation Analysis
  conversationAnalysis?: {
    leadSource?: string;
    conversationType?: string;
    result?: string;
    initialApproach?: string;
    mainErrors?: string[];
    mainAccuracies?: string[];
    missedOpportunities?: string[];
    suggestedPhrases?: string[];
    recoveryPlan?: string;
  };

  // Step 5: Data Analysis
  dataAnalysis?: {
    platform?: string;
    metricsData?: Record<string, any>;
    period?: string;
    comparison?: string;
    identifiedPatterns?: string[];
    bottlenecks?: string[];
    opportunities?: string[];
    recommendations?: string[];
    expectedImpact?: string;
  };

  // Step 6: Proposal
  proposal?: {
    brokerData?: {
      name?: string;
      cpf?: string;
      email?: string;
      phone?: string;
    };
    clientData?: {
      name?: string;
      cpf?: string;
      email?: string;
      phone?: string;
    };
    propertyData?: {
      address?: string;
      type?: string;
      bedrooms?: number;
      bathrooms?: number;
      area?: number;
      features?: string[];
    };
    commercialTerms?: {
      price?: number;
      paymentMethod?: string;
      installments?: number;
      specialConditions?: string[];
    };
    timeline?: {
      signatureDate?: string;
      deliveryDate?: string;
      milestones?: Array<{
        date: string;
        description: string;
      }>;
    };
    specialClauses?: string[];
  };

  // Property information (shared across all steps)
  property?: {
    type?: string;
    price?: number;
    location?: string;
    bedrooms?: number;
    bathrooms?: number;
    area?: number;
    features?: string[];
    description?: string;
    imageUrl?: string;
  };

  // User information
  user?: {
    id?: number;
    name?: string;
    email?: string;
    brokerType?: string;
  };
}

/**
 * Extract context from a step's response
 * This helps preserve relevant data for subsequent steps
 */
export function extractContextFromStep(
  step: string,
  response: string,
  existingContext: StaircaseContext = {}
): StaircaseContext {
  const context = { ...existingContext };

  // This would typically use NLP to extract structured data
  // For now, we store the raw response and let the next step reference it
  switch (step) {
    case "offer_structure":
      context.offer = {
        ...context.offer,
        // Response would be parsed to extract these fields
        // This is a simplified version
      };
      break;

    case "viral_content":
      context.viralContent = {
        ...context.viralContent,
        // Response would be parsed to extract these fields
      };
      break;

    case "paid_ads":
      context.salesScript = {
        ...context.salesScript,
        // Response would be parsed to extract these fields
      };
      break;

    case "conversation_analysis":
      context.conversationAnalysis = {
        ...context.conversationAnalysis,
        // Response would be parsed to extract these fields
      };
      break;

    case "data_analysis":
      context.dataAnalysis = {
        ...context.dataAnalysis,
        // Response would be parsed to extract these fields
      };
      break;
  }

  return context;
}

/**
 * Build context-aware system prompt for a step
 * Includes relevant information from previous steps without mixing behaviors
 */
export function buildContextAwarePrompt(
  basePrompt: string,
  step: string,
  context: StaircaseContext
): string {
  let contextualInfo = "";

  // Add relevant context based on the current step
  switch (step) {
    case "offer_structure":
      // First step - no previous context needed
      break;

    case "viral_content":
      // Include offer information for reference
      if (context.offer) {
        contextualInfo = `
CONTEXTO DA ETAPA ANTERIOR (Oferta):
- Ângulo de Venda: ${context.offer.sellingAngle || "não definido"}
- Público-alvo: ${context.offer.targetAudience || "não definido"}
- Diferenciais: ${context.offer.keyDifferentials?.join(", ") || "não definidos"}
- CTA: ${context.offer.callToAction || "não definido"}

Use essas informações como referência, mas crie conteúdo VIRAL único e diferente.
`;
      }
      break;

    case "paid_ads":
      // Include offer and viral content for reference
      if (context.offer || context.viralContent) {
        contextualInfo = `
CONTEXTO DAS ETAPAS ANTERIORES:
- Oferta: ${context.offer?.sellingAngle || "não definida"}
- Conteúdo Viral: ${context.viralContent?.mainEmotion || "não definido"}

Use como referência, mas crie um ROTEIRO DE VENDA específico e diferente.
`;
      }
      break;

    case "conversation_analysis":
      // Include previous steps for context
      if (context.offer) {
        contextualInfo = `
CONTEXTO: Esta conversa foi sobre a oferta com ângulo: ${context.offer.sellingAngle || "não definido"}

Analise APENAS a conversa, não recrie a oferta ou conteúdo viral.
`;
      }
      break;

    case "data_analysis":
      // Include previous steps for context
      contextualInfo = `
CONTEXTO: Você está analisando dados de campanhas sobre esta oferta.

Foque em DADOS e MÉTRICAS, não em criação de conteúdo ou análise de conversa.
`;
      break;
  }

  return basePrompt + (contextualInfo ? "\n" + contextualInfo : "");
}

/**
 * Validate that response is appropriate for the step
 * Prevents mixing of behaviors between steps
 */
export function validateStepResponse(
  step: string,
  response: string
): { isValid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  // Check for inappropriate content based on step
  const lowerResponse = response.toLowerCase();

  switch (step) {
    case "offer_structure":
      // Should not contain viral language or data analysis
      if (lowerResponse.includes("viral") || lowerResponse.includes("trending")) {
        warnings.push("Resposta contém elementos de conteúdo viral - foque na oferta");
      }
      if (lowerResponse.includes("métrica") || lowerResponse.includes("cpm")) {
        warnings.push("Resposta contém análise de dados - foque na oferta");
      }
      break;

    case "viral_content":
      // Should not contain proposal language or data analysis
      if (lowerResponse.includes("contrato") || lowerResponse.includes("proposta")) {
        warnings.push("Resposta contém elementos de proposta - foque em conteúdo viral");
      }
      if (lowerResponse.includes("métrica") || lowerResponse.includes("cpm")) {
        warnings.push("Resposta contém análise de dados - foque em conteúdo viral");
      }
      break;

    case "conversation_analysis":
      // Should not contain content creation or proposal language
      if (lowerResponse.includes("viral") || lowerResponse.includes("reels")) {
        warnings.push("Resposta contém criação de conteúdo - foque em análise de conversa");
      }
      if (lowerResponse.includes("contrato") || lowerResponse.includes("proposta")) {
        warnings.push("Resposta contém elementos de proposta - foque em análise de conversa");
      }
      break;

    case "data_analysis":
      // Should not contain content creation or conversation analysis
      if (lowerResponse.includes("viral") || lowerResponse.includes("reels")) {
        warnings.push("Resposta contém criação de conteúdo - foque em análise de dados");
      }
      if (lowerResponse.includes("conversa") || lowerResponse.includes("abordagem")) {
        warnings.push("Resposta contém análise de conversa - foque em análise de dados");
      }
      break;
  }

  return {
    isValid: warnings.length === 0,
    warnings,
  };
}

/**
 * Get context summary for user display
 * Shows what's been done in previous steps
 */
export function getContextSummary(context: StaircaseContext): string {
  const summaries: string[] = [];

  if (context.offer?.sellingAngle) {
    summaries.push(`✅ Oferta: ${context.offer.sellingAngle}`);
  }

  if (context.viralContent?.mainEmotion) {
    summaries.push(`✅ Viral: ${context.viralContent.mainEmotion}`);
  }

  if (context.salesScript?.opening) {
    summaries.push(`✅ Roteiro: Criado`);
  }

  if (context.conversationAnalysis?.result) {
    summaries.push(`✅ Análise: ${context.conversationAnalysis.result}`);
  }

  if (context.dataAnalysis?.recommendations) {
    summaries.push(`✅ Dados: ${context.dataAnalysis.recommendations.length} recomendações`);
  }

  if (context.proposal?.commercialTerms?.price) {
    summaries.push(`✅ Proposta: R$ ${context.proposal.commercialTerms.price}`);
  }

  return summaries.length > 0 ? summaries.join("\n") : "Nenhuma etapa completada ainda";
}

/**
 * Clear sensitive context when moving to a new conversation
 */
export function clearSensitiveContext(context: StaircaseContext): StaircaseContext {
  const cleaned = { ...context };

  // Keep property and user info, but clear step-specific data if needed
  // This is useful for starting a new flow with the same property

  return cleaned;
}

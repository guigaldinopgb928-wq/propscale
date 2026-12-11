/**
 * AI Staircase Logic for Real Estate Sales Process
 * 
 * Sequential flow:
 * 1. Offer Structure (Estruturação da Oferta)
 * 2. Viral Content (Conteúdo Viral para Instagram)
 * 3. Paid Ads (Anúncios Pagos)
 * 4. Conversation Analysis (Análise de Conversas)
 * 5. Data Analysis (Análise de Dados)
 */

export type StaircaseStep = 
  | "offer_structure"
  | "viral_content"
  | "paid_ads"
  | "conversation_analysis"
  | "data_analysis";

export interface StaircaseState {
  currentStep: StaircaseStep;
  completedSteps: StaircaseStep[];
  propertyData?: {
    type?: string;
    price?: number;
    location?: string;
    features?: string[];
  };
  contentData?: {
    viralIdeas?: string[];
    adsStrategy?: string;
  };
  conversationData?: {
    analysis?: string;
    improvements?: string[];
  };
}

const STAIRCASE_FLOW: StaircaseStep[] = [
  "offer_structure",
  "viral_content",
  "paid_ads",
  "conversation_analysis",
  "data_analysis",
];

/**
 * Get the next step in the staircase
 */
export function getNextStep(currentStep: StaircaseStep | null): StaircaseStep {
  if (!currentStep) return "offer_structure";
  
  const currentIndex = STAIRCASE_FLOW.indexOf(currentStep);
  if (currentIndex === -1 || currentIndex === STAIRCASE_FLOW.length - 1) {
    return "offer_structure"; // Loop back to start
  }
  
  return STAIRCASE_FLOW[currentIndex + 1];
}

/**
 * Get the previous step in the staircase
 */
export function getPreviousStep(currentStep: StaircaseStep): StaircaseStep | null {
  const currentIndex = STAIRCASE_FLOW.indexOf(currentStep);
  if (currentIndex <= 0) return null;
  return STAIRCASE_FLOW[currentIndex - 1];
}

/**
 * Get progress percentage
 */
export function getStaircaseProgress(currentStep: StaircaseStep): number {
  const index = STAIRCASE_FLOW.indexOf(currentStep);
  if (index === -1) return 0;
  return Math.round(((index + 1) / STAIRCASE_FLOW.length) * 100);
}

/**
 * Get step description
 */
export function getStepDescription(step: StaircaseStep): string {
  const descriptions: Record<StaircaseStep, string> = {
    offer_structure: "Estruturação da Oferta",
    viral_content: "Conteúdo Viral para Instagram",
    paid_ads: "Estratégia de Anúncios Pagos",
    conversation_analysis: "Análise de Conversas",
    data_analysis: "Análise de Dados",
  };
  return descriptions[step];
}

/**
 * Get step emoji
 */
export function getStepEmoji(step: StaircaseStep): string {
  const emojis: Record<StaircaseStep, string> = {
    offer_structure: "📋",
    viral_content: "🔥",
    paid_ads: "📢",
    conversation_analysis: "💬",
    data_analysis: "📊",
  };
  return emojis[step];
}

/**
 * Get questions for each step
 */
export function getStepQuestions(step: StaircaseStep): string[] {
  const questions: Record<StaircaseStep, string[]> = {
    offer_structure: [
      "Qual é o tipo de imóvel que você está vendendo?",
      "Qual é o preço do imóvel?",
      "Qual é a localização principal?",
      "Quais são os principais diferenciais?",
    ],
    viral_content: [
      "Qual é o seu público-alvo principal?",
      "Que tipo de conteúdo funciona melhor com seu público?",
      "Você quer focar em educação, entretenimento ou inspiração?",
    ],
    paid_ads: [
      "Qual é seu orçamento mensal para anúncios?",
      "Qual é a sua meta de conversão?",
      "Você prefere segmentar por idade, localização ou interesse?",
    ],
    conversation_analysis: [
      "Você tem conversas de WhatsApp para analisar?",
      "Quer focar em melhorar o fechamento de vendas?",
      "Quer entender melhor as objeções dos clientes?",
    ],
    data_analysis: [
      "Você acompanha suas métricas de vendas?",
      "Qual é sua taxa de conversão atual?",
      "Quer identificar padrões de sucesso?",
    ],
  };
  return questions[step];
}

/**
 * Get system prompt for each step
 */
export function getStepSystemPrompt(step: StaircaseStep): string {
  const prompts: Record<StaircaseStep, string> = {
    offer_structure: `Você é um especialista em estruturação de ofertas imobiliárias. 
    Sua tarefa é ajudar o corretor a estruturar uma oferta profissional e atraente.
    Considere: tipo de imóvel, preço, localização, diferenciais, público-alvo.
    Forneça uma estrutura clara e pronta para usar.`,
    
    viral_content: `Você é um criador de conteúdo viral para Instagram especializado em imóveis.
    Sua tarefa é gerar ideias criativas e fora da caixa que geram engajamento.
    Use hooks visuais, storytelling, e tendências do momento.
    Forneça ideias específicas e roteiros prontos para usar.`,
    
    paid_ads: `Você é um especialista em publicidade paga para imóveis.
    Sua tarefa é criar estratégias de anúncios que convertem.
    Considere: segmentação, copywriting, call-to-action, orçamento.
    Forneça uma estratégia completa com textos prontos.`,
    
    conversation_analysis: `Você é um coach de vendas especializado em análise de conversas.
    Sua tarefa é analisar conversas de WhatsApp e identificar oportunidades de melhoria.
    Forneça feedback construtivo, pontos fortes e áreas de desenvolvimento.
    Inclua scripts de melhoria para situações específicas.`,
    
    data_analysis: `Você é um analista de dados especializado em mercado imobiliário.
    Sua tarefa é ajudar o corretor a entender seus números e identificar padrões.
    Forneça insights acionáveis e recomendações baseadas em dados.
    Mostre oportunidades de crescimento.`,
  };
  return prompts[step];
}

/**
 * Check if user can proceed to next step
 */
export function canProceedToNextStep(
  currentStep: StaircaseStep,
  completedSteps: StaircaseStep[]
): boolean {
  // Always allow proceeding to the next step
  // The system will guide the user through the flow
  return true;
}

/**
 * Initialize staircase state
 */
export function initializeStaircaseState(): StaircaseState {
  return {
    currentStep: "offer_structure",
    completedSteps: [],
    propertyData: {},
    contentData: {},
    conversationData: {},
  };
}

/**
 * Update staircase state after completing a step
 */
export function updateStaircaseState(
  state: StaircaseState,
  stepData: any
): StaircaseState {
  const updatedState = { ...state };
  
  // Mark current step as completed
  if (!updatedState.completedSteps.includes(state.currentStep)) {
    updatedState.completedSteps.push(state.currentStep);
  }
  
  // Update step-specific data
  switch (state.currentStep) {
    case "offer_structure":
      updatedState.propertyData = { ...updatedState.propertyData, ...stepData };
      break;
    case "viral_content":
      updatedState.contentData = { ...updatedState.contentData, ...stepData };
      break;
    case "paid_ads":
      updatedState.contentData = { ...updatedState.contentData, ...stepData };
      break;
    case "conversation_analysis":
      updatedState.conversationData = { ...updatedState.conversationData, ...stepData };
      break;
    case "data_analysis":
      updatedState.conversationData = { ...updatedState.conversationData, ...stepData };
      break;
  }
  
  // Move to next step
  updatedState.currentStep = getNextStep(state.currentStep);
  
  return updatedState;
}

/**
 * Get summary of completed steps
 */
export function getStaircaseSummary(state: StaircaseState): string {
  const completed = state.completedSteps.map(step => `✓ ${getStepDescription(step)}`).join("\n");
  const current = `→ ${getStepDescription(state.currentStep)}`;
  
  return `
Progresso da Escadinha:
${completed}
${current}

Próximos passos: Complete a etapa atual para continuar.
  `.trim();
}

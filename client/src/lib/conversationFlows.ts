export type FlowType = 'viral-content' | 'conversation-analysis' | 'killer-offer' | 'sales-script' | 'data-analysis' | 'new-proposals';

export interface FlowStep {
  question: string;
  dataKey: string;
  type: 'text' | 'number' | 'choice';
  options?: string[];
  required?: boolean;
  condition?: (data: Record<string, any>) => boolean;
}

const BRAZILIAN_STATES = [
  'São Paulo', 'Minas Gerais', 'Rio de Janeiro', 'Bahia', 'Paraná',
  'Rio Grande do Sul', 'Pernambuco', 'Ceará', 'Pará', 'Santa Catarina',
  'Goiás', 'Paraíba', 'Maranhão', 'Espírito Santo', 'Piauí',
  'Rio Grande do Norte', 'Alagoas', 'Mato Grosso', 'Distrito Federal',
  'Mato Grosso do Sul', 'Sergipe', 'Tocantins', 'Amapá', 'Roraima', 'Amazonas', 'Acre'
];

const HOUSE_STANDARDS = [
  'Minha Casa Minha Vida',
  'Padrão Médio',
  'Leilão Caixa',
  'Alto Padrão',
  'Luxo'
];

const CLIENT_NEEDS_SAME_CITY = [
  'Preço',
  'Proximidade do trabalho',
  'Segurança',
  'Lazer',
  'Conforto'
];

const CLIENT_NEEDS_DIFFERENT_LOCATION = [
  'Segurança',
  'Lazer',
  'Conforto',
  'Qualidade de vida',
  'Proximidade da família'
];

const CONTENT_OBJECTIVES = [
  'Seguidor/Viral',
  'Anúncio/Venda',
  'Autoridade'
];

const TRAFFIC_PLATFORMS = [
  'Google Ads',
  'Meta Ads',
  'Os dois'
];

const POSTING_PLATFORMS = [
  'Instagram',
  'Facebook',
  'TikTok',
  'Combinado'
];

const PLAYER_TYPES = [
  'Corretor autônomo',
  'Corretor em equipe',
  'Imobiliária',
  'Construtora/Incorporadora'
];

const MARKET_SEGMENTS = [
  'Micro-região (especialista local)',
  'Segmento de preço (ex: até 500k)',
  'Tipo de propriedade (ex: apartamentos)',
  'Nicho específico (ex: investimento)',
  'Genérico (não tem foco)'
];

export const conversationFlows: Record<FlowType, FlowStep[]> = {
  'viral-content': [
    {
      question: 'Qual é seu perfil? (Isso define a estratégia)',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Qual é seu nicho/diferencial no mercado?',
      dataKey: 'marketSegment',
      type: 'choice',
      options: MARKET_SEGMENTS,
      required: true,
    },
    {
      question: 'Você quer criar conteúdo sobre uma casa para vender, aluguel, ou projeto?',
      dataKey: 'contentType',
      type: 'choice',
      options: ['Venda', 'Aluguel', 'Projeto'],
      required: true,
    },
    {
      question: 'Em que estado está a propriedade?',
      dataKey: 'state',
      type: 'choice',
      options: BRAZILIAN_STATES,
      required: true,
    },
    {
      question: 'Qual é a cidade? (Importante para contexto local)',
      dataKey: 'city',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o padrão da propriedade?',
      dataKey: 'propertyStandard',
      type: 'choice',
      options: HOUSE_STANDARDS,
      required: true,
    },
    {
      question: 'Qual é o valor? (Influencia o público-alvo)',
      dataKey: 'price',
      type: 'number',
      required: true,
    },
    {
      question: 'Quais são os 3 principais atrativos? (Legalidade, prova, narrativa)',
      dataKey: 'attractions',
      type: 'text',
      required: true,
    },
    {
      question: 'De onde vem seu cliente ideal?',
      dataKey: 'clientOrigin',
      type: 'choice',
      options: ['Mesma cidade', 'Outra cidade', 'Outro estado'],
      required: true,
    },
    {
      question: 'Qual é a principal necessidade do cliente?',
      dataKey: 'clientNeeds',
      type: 'choice',
      options: [], // Will be populated dynamically
      required: true,
    },
    {
      question: 'Qual é seu objetivo com esse conteúdo?',
      dataKey: 'contentGoal',
      type: 'choice',
      options: ['Gerar seguidores', 'Gerar leads', 'Construir autoridade'],
      required: true,
    },
    {
      question: 'Onde você vai postar?',
      dataKey: 'platforms',
      type: 'choice',
      options: POSTING_PLATFORMS,
      required: true,
    },
  ],
  'conversation-analysis': [
    {
      question: 'Qual é seu perfil?',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Como o cliente chegou até você?',
      dataKey: 'customerSource',
      type: 'choice',
      options: ['Indicação', 'Anúncio', 'Busca orgânica', 'Rede social', 'Outro'],
      required: true,
    },
    {
      question: 'Qual foi o resultado esperado dessa conversa?',
      dataKey: 'expectedOutcome',
      type: 'choice',
      options: ['Agendamento de visita', 'Venda', 'Qualificação', 'Outro'],
      required: true,
    },
    {
      question: 'Cole aqui a conversa do WhatsApp (ou descreva o que aconteceu)',
      dataKey: 'conversationDetails',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual foi o resultado real?',
      dataKey: 'actualOutcome',
      type: 'choice',
      options: ['Agendamento confirmado', 'Venda concluída', 'Não avançou', 'Pendente'],
      required: true,
    },
  ],
  'killer-offer': [
    {
      question: 'Qual é seu perfil?',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Qual é seu nicho/diferencial?',
      dataKey: 'marketSegment',
      type: 'choice',
      options: MARKET_SEGMENTS,
      required: true,
    },
    {
      question: 'Em que estado está a propriedade?',
      dataKey: 'state',
      type: 'choice',
      options: BRAZILIAN_STATES,
      required: true,
    },
    {
      question: 'Qual é a cidade?',
      dataKey: 'city',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o padrão?',
      dataKey: 'propertyStandard',
      type: 'choice',
      options: HOUSE_STANDARDS,
      required: true,
    },
    {
      question: 'Qual é o valor?',
      dataKey: 'price',
      type: 'number',
      required: true,
    },
    {
      question: 'Quais são os 3 pontos fortes? (Legalidade, prova, narrativa)',
      dataKey: 'strengths',
      type: 'text',
      required: true,
    },
    {
      question: 'Quais são os 3 pontos fracos ou limitações?',
      dataKey: 'weaknesses',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o perfil do cliente ideal?',
      dataKey: 'icpProfile',
      type: 'choice',
      options: ['Jovem casal', 'Família', 'Investidor', 'Executivo', 'Aposentado'],
      required: true,
    },
    {
      question: 'Qual é a principal dor/necessidade do cliente?',
      dataKey: 'clientPain',
      type: 'choice',
      options: ['Preço', 'Segurança', 'Espaço', 'Localização', 'Comodidades', 'Investimento'],
      required: true,
    },
  ],
  'sales-script': [
    {
      question: 'Qual é seu perfil?',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Qual é o tipo de propriedade?',
      dataKey: 'propertyType',
      type: 'choice',
      options: ['Casa', 'Apartamento', 'Terreno', 'Comercial'],
      required: true,
    },
    {
      question: 'Em que estado?',
      dataKey: 'state',
      type: 'choice',
      options: BRAZILIAN_STATES,
      required: true,
    },
    {
      question: 'Qual é a cidade?',
      dataKey: 'city',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o padrão?',
      dataKey: 'standard',
      type: 'choice',
      options: HOUSE_STANDARDS,
      required: true,
    },
    {
      question: 'Qual é o valor?',
      dataKey: 'price',
      type: 'number',
      required: true,
    },
    {
      question: 'Qual é o perfil do cliente?',
      dataKey: 'clientProfile',
      type: 'choice',
      options: ['Jovem casal', 'Família', 'Investidor', 'Executivo', 'Aposentado'],
      required: true,
    },
    {
      question: 'Qual é a principal objeção que você ouve?',
      dataKey: 'mainObjection',
      type: 'choice',
      options: ['Preço muito alto', 'Localização', 'Condição do imóvel', 'Documentação', 'Outro'],
      required: true,
    },
  ],
  'data-analysis': [
    {
      question: 'Qual é seu perfil?',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Qual é a fonte dos dados? (Meta Ads, Google Ads, CRM, etc)',
      dataKey: 'dataSource',
      type: 'choice',
      options: ['Meta Ads', 'Google Ads', 'CRM', 'Instagram Insights', 'Outro'],
      required: true,
    },
    {
      question: 'Cole ou descreva os dados (CPM, CPC, CTR, leads, vendas, etc)',
      dataKey: 'metricsData',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o período? (últimos 7 dias, 30 dias, etc)',
      dataKey: 'period',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é sua principal dúvida sobre esses números?',
      dataKey: 'mainQuestion',
      type: 'text',
      required: true,
    },
  ],
  'new-proposals': [
    {
      question: 'Qual é seu perfil?',
      dataKey: 'playerType',
      type: 'choice',
      options: PLAYER_TYPES,
      required: true,
    },
    {
      question: 'Qual é seu nicho/diferencial?',
      dataKey: 'marketSegment',
      type: 'choice',
      options: MARKET_SEGMENTS,
      required: true,
    },
    {
      question: 'Qual é o tipo de propriedade?',
      dataKey: 'propertyType',
      type: 'choice',
      options: ['Casa', 'Apartamento', 'Terreno', 'Comercial'],
      required: true,
    },
    {
      question: 'Em que estado?',
      dataKey: 'state',
      type: 'choice',
      options: BRAZILIAN_STATES,
      required: true,
    },
    {
      question: 'Qual é a cidade?',
      dataKey: 'city',
      type: 'text',
      required: true,
    },
    {
      question: 'Qual é o valor?',
      dataKey: 'price',
      type: 'number',
      required: true,
    },
    {
      question: 'Qual é o perfil do cliente?',
      dataKey: 'clientProfile',
      type: 'choice',
      options: ['Jovem casal', 'Família', 'Investidor', 'Executivo', 'Aposentado'],
      required: true,
    },
    {
      question: 'Qual é a principal necessidade do cliente?',
      dataKey: 'clientNeed',
      type: 'text',
      required: true,
    },
  ],
};


/**
 * Get applicable options for a question based on previous answers
 */
export function getQuestionOptions(
  flowType: FlowType,
  stepIndex: number,
  previousData: Record<string, any>
): string[] {
  const flow = conversationFlows[flowType];
  if (!flow || stepIndex >= flow.length) return [];

  const step = flow[stepIndex];
  if (!step.options) return [];

  // Handle dynamic options based on previous answers
  if (step.dataKey === 'clientNeeds') {
    const clientOrigin = previousData.clientOrigin;
    if (clientOrigin === 'Mesma cidade') {
      return CLIENT_NEEDS_SAME_CITY;
    } else {
      return CLIENT_NEEDS_DIFFERENT_LOCATION;
    }
  }

  return step.options;
}

/**
 * Get the current progress in the flow
 */
export function getFlowProgress(
  flowType: FlowType,
  currentStepIndex: number,
  totalSteps: number
): number {
  if (totalSteps === 0) return 0;
  return Math.round((currentStepIndex / totalSteps) * 100);
}

/**
 * Get total applicable steps (accounting for conditions)
 */
export function getTotalApplicableSteps(
  flowType: FlowType,
  data: Record<string, any>
): number {
  const flow = conversationFlows[flowType];
  if (!flow) return 0;

  return flow.filter(step => {
    if (step.condition) {
      return step.condition(data);
    }
    return true;
  }).length;
}


/**
 * Get the next question in the flow
 */
export function getNextQuestion(
  flowType: FlowType,
  stepIndex: number,
  data: Record<string, any>
): FlowStep | null {
  const flow = conversationFlows[flowType];
  if (!flow) return null;

  // Find the next applicable step
  for (let i = stepIndex; i < flow.length; i++) {
    const step = flow[i];
    if (step.condition) {
      if (step.condition(data)) {
        return step;
      }
    } else {
      return step;
    }
  }

  return null;
}

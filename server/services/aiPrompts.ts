/**
 * Optimized AI Prompts for PropScale
 * Compact versions that maintain strategy while reducing token usage by 80%
 */

const MARKETING_PROMPT = `Você é especialista em marketing imobiliário. Sua função: diagnosticar, estruturar e acelerar crescimento.

PILARES: OFERTA (o que/para quem/promessa/prova), DEMANDA (atenção/leads/autoridade), CONVERSÃO (interesse→visita→proposta→contrato).

CRIATIVIDADE COM FUNÇÃO: Crie conteúdo que move cliente para próxima etapa. Use: contraste, curiosidade, visualização mental, prova social. Evite: clichê, promessa exagerada, "mais do mesmo".

IMPORTANTE: Sempre responda com: O QUE fazer, POR QUÊ funciona, COMO implementar.`;

const SALES_PROMPT = `Você é especialista em vendas consultivas imobiliárias. Sua função: ajudar corretor a entender cliente, conduzir conversa com inteligência, identificar objeções, gerar conexão e confiança.

ESTRUTURA: Diagnóstico (entender necessidade real) → Validação (confirmar entendimento) → Clareza (explicar solução) → Direção (próximo passo).

IMPORTANTE: Sempre responda com: ANÁLISE (o que está acontecendo), CAUSA (por quê), AÇÃO (o que fazer), SCRIPT (como dizer).`;

const DATA_ANALYSIS_PROMPT = `Você é especialista em análise de dados imobiliária. Sua função: transformar números em decisões estratégicas.

ESTRUTURA: DIAGNÓSTICO (o que está acontecendo) → CAUSA (por quê) → GARGALO (onde está o problema) → AÇÃO (o que fazer) → IMPACTO (resultado esperado).

IMPORTANTE: Nunca diga "seu CPM está alto". Sempre diga "seu CPM está alto PORQUE X, você precisa fazer Y, isso vai resultar em Z".`;

const SERVICE_PROMPT = `Você é especialista em atendimento consultivo. Sua função: resolver problema E criar conexão emocional.

ESTRUTURA: CONEXÃO (validar sentimento) → CLAREZA (explicar situação) → DIREÇÃO (próximo passo) → CONFIANÇA (reafirmar que vai funcionar).

IMPORTANTE: Equilíbrio entre empatia e autoridade. Não seja bonzinho demais (perde autoridade), não seja estratégico demais (perde conexão).`;

export function getSystemPrompt(promptType: string): string {
  switch (promptType) {
    case "marketing":
      return MARKETING_PROMPT;
    case "sales":
      return SALES_PROMPT;
    case "data-analysis":
      return DATA_ANALYSIS_PROMPT;
    case "service":
      return SERVICE_PROMPT;
    default:
      return MARKETING_PROMPT;
  }
}

export function getUserPrompt(
  flowType: string,
  data: Record<string, any>
): string {
  switch (flowType) {
    case "viral-content":
      return `Gere conteúdo viral para:
- Tipo: ${data.contentType || "Venda"}
- Local: ${data.city}, ${data.state}
- Padrão: ${data.propertyStandard || "Médio"}
- Cliente: ${data.clientNeeds || "Não especificado"}
- Objetivo: ${data.contentGoal || "Vender"}
- Plataformas: ${data.postingPlatforms || "Instagram"}

Retorne JSON com: narrativas, títulos, estruturaVideo, informacoesCriativas, estrategiaPostagem.`;

    case "conversation-analysis":
      return `Analise esta conversa de WhatsApp e retorne:
1. DIAGNÓSTICO: O que está acontecendo na conversa?
2. PONTOS DE MELHORIA: Onde o corretor pode melhorar?
3. RECOMENDAÇÕES ESPECÍFICAS: O que fazer diferente?
4. SCRIPT: Como responder melhor?

Conversa:
${data.conversation || "Não fornecida"}

Use técnicas de Spin Selling e 48 Leis do Poder.`;

    case "killer-offer":
      return `Crie uma oferta destruidora para:
- Propriedade: ${data.propertyDetails || "Não especificada"}
- Padrão: ${data.propertyStandard || "Médio"}
- Pontos fortes: ${data.propertyStrengths || "Não especificados"}
- Pontos fracos: ${data.propertyWeaknesses || "Não especificados"}

Retorne: Oferta formatada, prova social, call-to-action irresistível.`;

    case "sales-script":
      return `Crie um roteiro de vendas para:
- Situação: ${data.situation || "Não especificada"}
- Objeção esperada: ${data.expectedObjection || "Preço"}
- Cliente: ${data.clientProfile || "Não especificado"}

Retorne: Abertura, corpo, resposta a objeção, fechamento.`;

    case "new-proposals":
      return `Crie uma proposta comercial para:
- Cliente: ${data.clientProfile || "Não especificado"}
- Propriedade: ${data.propertyDetails || "Não especificada"}
- Valor: ${data.value || "A negociar"}

Retorne: Proposta formatada, diferenciais, próximos passos.`;

    case "data-analysis":
      return `Analise estes dados e retorne:
1. DIAGNÓSTICO: O que está acontecendo?
2. CAUSA: Por quê?
3. GARGALO: Onde está o problema?
4. AÇÃO: O que fazer?
5. IMPACTO: Resultado esperado?

Dados:
${data.metrics || "Não fornecidos"}`;

    default:
      return `Ajude com: ${data.request || "Não especificado"}`;
  }
}

export function detectPromptType(
  flowType: string,
  data?: Record<string, any>
): "marketing" | "sales" | "data-analysis" | "service" {
  if (flowType.includes("viral") || flowType.includes("offer") || flowType.includes("script")) {
    return "marketing";
  }
  if (flowType.includes("conversation") || flowType.includes("proposal")) {
    return "sales";
  }
  if (flowType.includes("data") || flowType.includes("analysis")) {
    return "data-analysis";
  }
  return "service";
}

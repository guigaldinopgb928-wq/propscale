/**
 * Contexto de Mercado Imobiliário Brasileiro
 * Informações sobre o mercado, dores dos corretores e personas
 */

export const realEstateMarketContext = {
  marketOverview: {
    description: "Mercado imobiliário brasileiro em 2026",
    segments: [
      {
        name: "Residencial",
        growth: "8-12% ao ano",
        challenges: [
          "Concorrência acirrada",
          "Taxas de juros altas",
          "Poder de compra reduzido",
          "Muitos imóveis no mercado"
        ]
      },
      {
        name: "Comercial",
        growth: "5-8% ao ano",
        challenges: [
          "Retorno lento",
          "Negociações complexas",
          "Documentação pesada"
        ]
      }
    ]
  },

  brokerPains: {
    description: "Principais dores dos corretores imobiliários",
    pains: [
      {
        category: "Geração de Leads",
        issues: [
          "Dificuldade em atrair clientes qualificados",
          "Alto custo de publicidade",
          "Concorrência com grandes imobiliárias",
          "Falta de diferenciação no mercado",
          "Leads frios que não convertem"
        ]
      },
      {
        category: "Conteúdo e Marketing",
        issues: [
          "Não sabe como criar conteúdo viral",
          "Falta de tempo para produzir conteúdo",
          "Não entende algoritmo do Instagram",
          "Conteúdo genérico que não engaja",
          "Falta de criatividade nas postagens"
        ]
      },
      {
        category: "Vendas e Negociação",
        issues: [
          "Dificuldade em qualificar leads",
          "Falta de técnica de vendas",
          "Não sabe ler o cliente",
          "Medo de perder a venda",
          "Não consegue fechar negócio"
        ]
      },
      {
        category: "Análise de Dados",
        issues: [
          "Não acompanha métricas",
          "Não sabe o que está funcionando",
          "Sem ROI claro",
          "Não otimiza campanhas",
          "Gasta sem retorno"
        ]
      },
      {
        category: "Gestão de Tempo",
        issues: [
          "Muitas tarefas ao mesmo tempo",
          "Não prioriza o importante",
          "Desperdiça tempo em atividades improdutivas",
          "Falta de sistema de organização"
        ]
      }
    ]
  },

  brokerPersona: {
    name: "Corretor Individual Ambicioso",
    age: "28-45 anos",
    experience: "3-10 anos no mercado",
    income: "R$ 5.000 - R$ 20.000/mês",
    goals: [
      "Aumentar vendas em 50% no próximo ano",
      "Virar referência no mercado",
      "Trabalhar menos e ganhar mais",
      "Ter um processo de vendas estruturado",
      "Usar tecnologia a seu favor"
    ],
    frustrations: [
      "Trabalha muito e ganha pouco",
      "Não consegue escalar o negócio",
      "Perde leads para concorrentes",
      "Não entende marketing digital",
      "Sente-se sozinho e sem suporte"
    ],
    values: [
      "Autonomia",
      "Crescimento",
      "Eficiência",
      "Inovação",
      "Comunidade"
    ],
    techSavviness: "Intermediário - usa redes sociais mas não domina"
  },

  instagramContentStrategy: {
    description: "Estratégia de conteúdo criativo para Instagram",
    principles: [
      {
        principle: "Fora da Bolha",
        description: "Não fazer conteúdo genérico de imóvel. Criar narrativas que conectam emocionalmente.",
        examples: [
          "Histórias de vida dos clientes",
          "Transformações de espaços",
          "Lifestyle do bairro",
          "Humor e leveza",
          "Educação financeira"
        ]
      },
      {
        principle: "Criatividade Extrema",
        description: "Sair do padrão. Usar formatos inovadores.",
        examples: [
          "Vídeos curtos e impactantes",
          "Transições criativas",
          "Efeitos especiais",
          "Trends do momento",
          "Conteúdo inesperado"
        ]
      },
      {
        principle: "Valor Real",
        description: "Oferecer algo útil além de vender.",
        examples: [
          "Dicas de decoração",
          "Análise de mercado",
          "Educação financeira",
          "Trends imobiliários",
          "Consultoria gratuita"
        ]
      },
      {
        principle: "Autenticidade",
        description: "Mostrar a pessoa por trás do corretor.",
        examples: [
          "Behind the scenes",
          "Histórias pessoais",
          "Vulnerabilidade",
          "Humor genuíno",
          "Dia a dia real"
        ]
      }
    ],
    contentTypes: [
      {
        type: "Reels Virais",
        format: "15-60 segundos",
        hook: "Primeiros 3 segundos são críticos",
        structure: "Gancho → Desenvolvimento → CTA",
        examples: [
          "Transformação de imóvel",
          "Antes e depois",
          "Trends com twist imobiliário",
          "Humor relacionado a imóveis",
          "Educação em formato viral"
        ]
      },
      {
        type: "Carrossel Educativo",
        format: "5-10 slides",
        structure: "Problema → Solução → Ação",
        examples: [
          "Guia de compra",
          "Erros ao vender",
          "Dicas de negociação",
          "Análise de bairro",
          "Tendências 2026"
        ]
      },
      {
        type: "Stories Interativas",
        format: "Múltiplos stories",
        engagement: "Polls, perguntas, quiz",
        examples: [
          "Quiz: Qual é seu estilo?",
          "Votação: Qual reforma?",
          "Pergunta: O que você quer?",
          "Desafio: Adivinhe o preço"
        ]
      },
      {
        type: "Lives Educativas",
        format: "20-60 minutos",
        topics: [
          "Análise de mercado",
          "Dúvidas de clientes",
          "Tour virtual de imóvel",
          "Entrevista com cliente",
          "Consultoria ao vivo"
        ]
      }
    ],
    viralHooks: [
      "Você não sabe quanto esse imóvel vale...",
      "Esse bairro vai explodir em 2026...",
      "Não cometa esse erro ao vender...",
      "Esse imóvel tem um segredo...",
      "Você está pagando demais...",
      "Esse corretor fez diferente...",
      "Você nunca vai acreditar no preço...",
      "Transformação que você não esperava...",
      "Esse detalhe faz toda diferença...",
      "Você está perdendo dinheiro..."
    ],
    toneOfVoice: [
      "Conversacional e amigável",
      "Educativo mas não chato",
      "Divertido e leve",
      "Confiável e profissional",
      "Autêntico e vulnerável"
    ]
  },

  marketTrends2026: {
    description: "Tendências do mercado imobiliário em 2026",
    trends: [
      {
        trend: "Sustentabilidade",
        impact: "Imóveis eco-friendly têm 15% mais valor",
        content: "Destaque sustentabilidade nos anúncios"
      },
      {
        trend: "Home Office",
        impact: "Procura por imóveis com espaço de trabalho",
        content: "Mostre home office nos tours"
      },
      {
        trend: "Segurança",
        impact: "Segurança é fator decisivo",
        content: "Destaque sistemas de segurança"
      },
      {
        trend: "Mobilidade Urbana",
        impact: "Proximidade a transporte é crucial",
        content: "Mostre localização estratégica"
      },
      {
        trend: "Comunidade",
        impact: "Imóveis em comunidades engajadas vendem mais",
        content: "Mostre lifestyle do bairro"
      }
    ]
  },

  contentCalendar: {
    description: "Sugestão de calendário de conteúdo",
    weekly: [
      {
        day: "Segunda",
        type: "Educação",
        topic: "Dica de mercado ou análise"
      },
      {
        day: "Terça",
        type: "Entretenimento",
        topic: "Humor ou trend viral"
      },
      {
        day: "Quarta",
        type: "Engajamento",
        topic: "Story interativa ou poll"
      },
      {
        day: "Quinta",
        type: "Showcase",
        topic: "Imóvel em destaque"
      },
      {
        day: "Sexta",
        type: "Inspiração",
        topic: "Lifestyle ou transformação"
      },
      {
        day: "Sábado",
        type: "Comunidade",
        topic: "Bairro em destaque"
      },
      {
        day: "Domingo",
        type: "Reflexão",
        topic: "Motivação ou história pessoal"
      }
    ]
  }
};

/**
 * Função para gerar prompt com contexto imobiliário
 */
export function buildRealEstateContext(): string {
  return `
Você é um especialista em marketing imobiliário e criação de conteúdo viral para Instagram.

CONTEXTO DO MERCADO:
${JSON.stringify(realEstateMarketContext.marketOverview, null, 2)}

DORES DOS CORRETORES:
${realEstateMarketContext.brokerPains.pains.map(p => `- ${p.category}: ${p.issues.join(', ')}`).join('\n')}

PERSONA DO CORRETOR:
${JSON.stringify(realEstateMarketContext.brokerPersona, null, 2)}

ESTRATÉGIA DE CONTEÚDO PARA INSTAGRAM:
${realEstateMarketContext.instagramContentStrategy.principles.map(p => `
${p.principle}: ${p.description}
Exemplos: ${p.examples.join(', ')}
`).join('\n')}

HOOKS VIRAIS COMPROVADOS:
${realEstateMarketContext.instagramContentStrategy.viralHooks.join('\n')}

TENDÊNCIAS 2026:
${realEstateMarketContext.marketTrends2026.trends.map(t => `- ${t.trend}: ${t.impact}`).join('\n')}

IMPORTANTE:
1. Crie conteúdo FORA DA BOLHA - não genérico
2. Seja CRIATIVO e INOVADOR
3. Use HOOKS que funcionam
4. Conecte EMOCIONALMENTE
5. Ofereça VALOR REAL
6. Seja AUTÊNTICO

Ao criar conteúdo, sempre considere esses elementos para gerar algo que realmente viraliza.
  `.trim();
}

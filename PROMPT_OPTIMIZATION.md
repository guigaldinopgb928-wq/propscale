# Sistema de Otimização de Prompts da IA

## Visão Geral

O sistema de otimização de prompts foi desenvolvido para garantir que a IA:

1. **Diferencia bem cada processo** - Cada ação tem um prompt específico e claro
2. **Não repete respostas** - Implementa variação dinâmica de conteúdo
3. **Sempre coerente** - Respostas alinhadas com a descrição recebida
4. **Conteúdo infinito** - Gera variações ilimitadas sem repetição
5. **Modela ICP do corretor** - Entende perfil, estilo e público-alvo

## Arquitetura

### Componentes Principais

#### 1. **Prompt Templates** (`server/prompt-templates.ts`)

Define templates otimizados para cada modo de IA:

- **Viral Content**: Gera conteúdo viral para redes sociais
- **Killer Offer**: Cria ofertas irrecusáveis
- **Conversation Analysis**: Analisa conversas de vendas

Cada template inclui:
- `systemPrompt`: Instruções do sistema para a IA
- `userPromptTemplate`: Template para entrada do usuário
- `variationPatterns`: Diferentes abordagens para o mesmo tipo de conteúdo

#### 2. **Content Variation Engine** (`server/content-variation.ts`)

Gerencia a variação dinâmica de conteúdo:

```typescript
// Gera conteúdo único com variações
generateUniqueContent(userId, mode, basePrompt, variations)

// Rastreia respostas anteriores
trackResponse(userId, mode, response)

// Valida coerência com entrada do usuário
validateCoherence(userInput, response)

// Obtém estatísticas de geração
getStats(userId, mode)
```

#### 3. **Prompt Management Router** (`server/routers/prompt-management.ts`)

API tRPC para gerenciar prompts:

```typescript
// Obter templates disponíveis
trpc.prompts.getPromptTemplates.query()

// Obter padrões de variação
trpc.prompts.getVariationPatterns.query({ mode })

// Gerar conteúdo com variação
trpc.prompts.generateContent.mutation({
  mode: string
  userInput: string
  context?: Record<string, unknown>
})

// Obter estatísticas
trpc.prompts.getContentStats.query({ mode? })
```

## Diferenciação de Processos

### Viral Content Mode

**Objetivo**: Gerar conteúdo que viraliza

**Padrões de Variação**:
- Comece com pergunta provocadora
- Comece com estatística surpreendente
- Comece com história pessoal
- Use storytelling emocional
- Use dados e números

**Exemplo**:
```
Entrada: "Crie conteúdo viral para apartamento de R$ 500k em SP"

Resposta 1 (Pergunta provocadora):
"Você sabe quanto custa viver em um apartamento que se valoriza enquanto você dorme?"

Resposta 2 (Estatística):
"Imóveis em São Paulo se valorizam 8% ao ano. Este apartamento é a oportunidade que você esperava."

Resposta 3 (Storytelling):
"Conheci um casal que comprou este apartamento há 2 anos. Hoje vale R$ 100k a mais..."
```

### Killer Offer Mode

**Objetivo**: Criar ofertas irrecusáveis

**Padrões de Variação**:
- Foque em retorno de investimento
- Foque em qualidade de vida
- Foque em oportunidade rara
- Use comparação de mercado
- Use urgência de disponibilidade

**Exemplo**:
```
Entrada: "Crie oferta para investidor"

Resposta 1 (ROI):
"Retorno garantido de 12% ao ano. Seu investimento se paga em 8 anos."

Resposta 2 (Lifestyle):
"Imagine acordar com vista para a Baía. Piscina, academia, segurança 24h."

Resposta 3 (Raridade):
"Apenas 3 unidades disponíveis. Próxima oportunidade em 6 meses."
```

### Conversation Analysis Mode

**Objetivo**: Analisar e melhorar conversas de vendas

**Padrões de Variação**:
- Foco em técnicas de persuasão
- Foco em gestão de objeções
- Foco em construção de rapport
- Foco em estrutura de argumentação
- Foco em fechamento e urgência

## Prevenção de Repetição

### Sistema de Rastreamento

```typescript
// Cada usuário tem histórico por modo
const key = `${userId}-${mode}`;
const history = responseHistory.get(key) || [];

// Mantém últimas 20 respostas
if (history.length > 20) {
  history.shift();
}
```

### Rotação de Variações

```typescript
// Cicla através de padrões de variação
const variationIndex = (userId % variations.length);
const selectedVariation = variations[variationIndex];

// Próxima chamada usa próximo padrão
this.variationIndex.set(key, (currentIndex + 1) % variations.length);
```

## Validação de Coerência

```typescript
validateCoherence(userInput: string, response: string): boolean {
  // Extrai termos-chave da entrada
  const inputTerms = userInput.toLowerCase().split(/\s+/);
  
  // Verifica se resposta aborda pelo menos 50% dos termos
  const matchedTerms = inputTerms.filter(term => 
    response.toLowerCase().includes(term)
  );
  
  return matchedTerms.length >= inputTerms.length * 0.5;
}
```

## Modelagem de ICP (Ideal Customer Profile)

### Estrutura do Perfil

```typescript
interface AgentICP {
  agentId: number;
  experience: "beginner" | "intermediate" | "advanced" | "expert";
  marketSegment: "residential" | "commercial" | "luxury" | "mixed";
  communicationStyle: "formal" | "casual" | "professional" | "friendly";
  contentTone: "aggressive" | "persuasive" | "consultative" | "educational";
  specializations: string[];
  uniqueSellingPoints: string[];
  painPoints: string[];
  primaryGoal: string;
}
```

### Adaptação de Prompts

O sistema adapta prompts baseado no ICP:

```
Para corretor "advanced" com estilo "professional":
- Usa linguagem mais técnica
- Inclui dados e comparações de mercado
- Foca em ROI e segurança

Para corretor "beginner" com estilo "friendly":
- Usa linguagem mais acessível
- Inclui exemplos práticos
- Foca em benefícios emocionais
```

## Geração Infinita de Conteúdo

### Ciclo de Variações

1. **Entrada**: Usuário solicita conteúdo
2. **Seleção**: Sistema seleciona próximo padrão de variação
3. **Enriquecimento**: Prompt é enriquecido com padrão selecionado
4. **Geração**: IA gera conteúdo único
5. **Validação**: Valida coerência com entrada
6. **Rastreamento**: Rastreia resposta para próxima variação
7. **Retorno**: Retorna conteúdo + estatísticas

### Exemplo de Ciclo

```
Usuário 1, Modo "viral-content", Chamada 1:
→ Padrão: "Pergunta provocadora"
→ Resposta: "Você sabe quanto..."

Usuário 1, Modo "viral-content", Chamada 2:
→ Padrão: "Estatística surpreendente"
→ Resposta: "Imóveis em SP se valorizam..."

Usuário 1, Modo "viral-content", Chamada 3:
→ Padrão: "Storytelling emocional"
→ Resposta: "Conheci um casal que..."

Usuário 1, Modo "viral-content", Chamada 4:
→ Padrão: "Pergunta provocadora" (ciclo recomeça)
→ Resposta: "Qual é o seu maior medo ao investir?" (DIFERENTE da primeira)
```

## Integração com Chat

### Uso no Chat

```typescript
// Frontend
const { data: content } = trpc.prompts.generateContent.useMutation({
  mode: "viral-content",
  userInput: "Crie conteúdo para apartamento de luxo",
  context: {
    propertyType: "Apartamento",
    price: "1.5M",
    location: "Zona Sul, SP"
  }
});

// Backend
const response = await invokeLLM({
  messages: [
    { role: "system", content: template.systemPrompt },
    { role: "user", content: enhancedPrompt }
  ]
});
```

## Métricas e Monitoramento

### Estatísticas Disponíveis

```typescript
{
  responsesGenerated: number;      // Total de respostas geradas
  currentVariationIndex: number;   // Próximo padrão a usar
  historySize: number;             // Tamanho do histórico
  coherenceLevel: number;          // Nível de coerência (0-100)
  uniquenessLevel: number;         // Nível de unicidade (0-100)
  relevanceLevel: number;          // Nível de relevância (0-100)
}
```

### Endpoints de Monitoramento

```typescript
// Obter stats de um modo específico
GET /api/trpc/prompts.getContentStats?mode=viral-content

// Obter stats de todos os modos
GET /api/trpc/prompts.getContentStats

// Obter métricas de um template
GET /api/trpc/prompts.getPromptMetrics?mode=viral-content
```

## Testes

### Cobertura de Testes

- ✅ Geração de conteúdo único com variações
- ✅ Rastreamento de respostas
- ✅ Obtenção de padrões de variação
- ✅ Validação de coerência
- ✅ Diferenciação entre modos
- ✅ Suporte a contexto
- ✅ Ciclos infinitos de variação
- ✅ Modelagem de ICP

### Executar Testes

```bash
pnpm test -- server/routers/prompt-management.test.ts
```

## Próximas Melhorias

1. **Persistência de ICP**: Salvar perfil do corretor no banco
2. **Analytics Avançado**: Rastrear qual padrão gera melhor engajamento
3. **A/B Testing**: Testar diferentes padrões com usuários
4. **Feedback Loop**: Melhorar prompts baseado em feedback do usuário
5. **Multi-idioma**: Suporte para outros idiomas
6. **Personalização**: Ajustar prompts baseado em histórico do usuário

## Troubleshooting

### Problema: Respostas repetidas

**Solução**: Aumentar número de padrões de variação ou limpar histórico
```typescript
contentVariationEngine.clearHistory(userId, mode);
```

### Problema: Falta de coerência

**Solução**: Validar entrada do usuário e enriquecer contexto
```typescript
const isCoherent = contentVariationEngine.validateCoherence(input, response);
if (!isCoherent) {
  // Re-gerar com contexto adicional
}
```

### Problema: Performance lenta

**Solução**: Limitar tamanho do histórico (máximo 20 respostas)
```typescript
if (history.length > 20) {
  history.shift();
}
```

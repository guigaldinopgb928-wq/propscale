/**
 * Dynamic Content Variation System
 */

export class ContentVariationEngine {
  private responseHistory: Map<string, string[]> = new Map();
  private variationIndex: Map<string, number> = new Map();

  generateUniqueContent(
    userId: number,
    mode: string,
    basePrompt: string,
    variations: string[]
  ): string {
    const key = `${userId}-${mode}`;
    const currentIndex = this.variationIndex.get(key) || 0;
    const selectedVariation = variations[currentIndex % variations.length];

    this.variationIndex.set(key, (currentIndex + 1) % variations.length);

    return `${basePrompt}\n\nABORDAGEM: ${selectedVariation}\n\nREGRA: Gere conteúdo COMPLETAMENTE ÚNICO.`;
  }

  trackResponse(userId: number, mode: string, response: string): void {
    const key = `${userId}-${mode}`;
    const history = this.responseHistory.get(key) || [];
    history.push(response);

    if (history.length > 20) {
      history.shift();
    }

    this.responseHistory.set(key, history);
  }

  getVariationPatterns(mode: string): string[] {
    const patterns: Record<string, string[]> = {
      "viral-content": [
        "Comece com pergunta provocadora",
        "Comece com estatística surpreendente",
        "Comece com história pessoal",
        "Use storytelling emocional",
        "Use dados e números",
      ],
      "killer-offer": [
        "Foque em retorno de investimento",
        "Foque em qualidade de vida",
        "Foque em oportunidade rara",
        "Use comparação de mercado",
        "Use urgência de disponibilidade",
      ],
      "conversation-analysis": [
        "Analise técnicas de persuasão",
        "Analise gestão de objeções",
        "Analise construção de rapport",
        "Identifique momentos críticos",
        "Identifique oportunidades perdidas",
      ],
    };

    return patterns[mode] || [];
  }

  validateCoherence(userInput: string, response: string): boolean {
    const inputTerms = userInput.toLowerCase().split(/\s+/).filter((t) => t.length > 3);
    const responseText = response.toLowerCase();
    const matchedTerms = inputTerms.filter((term) => responseText.includes(term));
    return matchedTerms.length >= inputTerms.length * 0.5;
  }

  getStats(userId: number, mode: string): any {
    const key = `${userId}-${mode}`;
    const history = this.responseHistory.get(key) || [];
    const currentIndex = this.variationIndex.get(key) || 0;

    return {
      responsesGenerated: history.length,
      currentVariationIndex: currentIndex,
    };
  }
}

export const contentVariationEngine = new ContentVariationEngine();

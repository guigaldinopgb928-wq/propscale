import { invokeLLM } from "../_core/llm";

export interface PropertyData {
  type: "residential" | "commercial" | "land" | "mixed";
  price: number;
  location: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  description?: string;
  features: string[];
  imageUrl?: string;
}

export interface GeneratedOffer {
  title: string;
  professionalDescription: string;
  sellingStrategy: string;
  keyDifferentials: string[];
  recommendedPrice: number;
  priceJustification: string;
  callToAction: string;
  targetAudience: string;
  marketAnalysis: string;
  nextSteps: string[];
}

/**
 * Generate a complete professional offer for a property using LLM
 * Includes: description, strategy, differentials, price recommendation, and CTA
 */
export async function generatePropertyOffer(
  propertyData: PropertyData
): Promise<GeneratedOffer> {
  const featuresList = propertyData.features.join(", ") || "Não informadas";
  const bedroomsInfo = propertyData.bedrooms ? `${propertyData.bedrooms} quartos` : "";
  const bathroomsInfo = propertyData.bathrooms ? `${propertyData.bathrooms} banheiros` : "";
  const areaInfo = propertyData.area ? `${propertyData.area}m²` : "";
  const propertySpecs = [bedroomsInfo, bathroomsInfo, areaInfo].filter(Boolean).join(", ");

  const prompt = `Você é um especialista em vendas imobiliárias com experiência em marketing e estratégia comercial. 
Analise o imóvel descrito abaixo e gere uma oferta profissional e completa.

DADOS DO IMÓVEL:
- Tipo: ${propertyData.type === "residential" ? "Residencial" : propertyData.type === "commercial" ? "Comercial" : propertyData.type === "land" ? "Terreno" : "Misto"}
- Localização: ${propertyData.location}
- Preço Atual: R$ ${propertyData.price.toLocaleString("pt-BR")}
- Especificações: ${propertySpecs}
- Características: ${featuresList}
- Descrição Adicional: ${propertyData.description || "Não informada"}

TAREFA:
Gere uma oferta profissional e estratégica com os seguintes elementos:

1. **TÍTULO ATRATIVO**: Um título que capture atenção e comunique valor
2. **DESCRIÇÃO PROFISSIONAL**: Descrição elegante e persuasiva do imóvel (2-3 parágrafos)
3. **ESTRATÉGIA DE VENDA**: Como vender este imóvel (público-alvo, abordagem, diferencial)
4. **DIFERENCIAIS PRINCIPAIS**: 3-5 pontos que fazem este imóvel se destacar
5. **ANÁLISE DE PREÇO**: Análise do preço no mercado (justo, competitivo, etc)
6. **RECOMENDAÇÃO DE PREÇO**: Preço recomendado baseado em mercado (pode ser igual ou ajustado)
7. **JUSTIFICATIVA DE PREÇO**: Por que este preço é justo e competitivo
8. **PÚBLICO-ALVO**: Quem é o comprador ideal para este imóvel
9. **ANÁLISE DE MERCADO**: Situação do mercado imobiliário para este tipo de imóvel
10. **CALL TO ACTION**: Uma frase persuasiva para motivar ação imediata
11. **PRÓXIMOS PASSOS**: 3-4 ações recomendadas para fechar a venda

Responda em JSON com a seguinte estrutura:
{
  "title": "Título atrativo",
  "professionalDescription": "Descrição profissional em 2-3 parágrafos",
  "sellingStrategy": "Estratégia de venda",
  "keyDifferentials": ["diferencial 1", "diferencial 2", "diferencial 3"],
  "recommendedPrice": número,
  "priceJustification": "Justificativa do preço",
  "callToAction": "Frase persuasiva para ação",
  "targetAudience": "Descrição do público-alvo",
  "marketAnalysis": "Análise de mercado",
  "nextSteps": ["passo 1", "passo 2", "passo 3"]
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em marketing imobiliário. Gere ofertas profissionais, persuasivas e estratégicas. Sempre responda em JSON válido.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "property_offer",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string", description: "Título atrativo do imóvel" },
              professionalDescription: {
                type: "string",
                description: "Descrição profissional e persuasiva",
              },
              sellingStrategy: {
                type: "string",
                description: "Estratégia de venda e diferencial",
              },
              keyDifferentials: {
                type: "array",
                items: { type: "string" },
                description: "Principais diferenciais do imóvel",
              },
              recommendedPrice: {
                type: "number",
                description: "Preço recomendado em reais",
              },
              priceJustification: {
                type: "string",
                description: "Justificativa do preço recomendado",
              },
              callToAction: {
                type: "string",
                description: "Call to action persuasivo",
              },
              targetAudience: {
                type: "string",
                description: "Descrição do público-alvo ideal",
              },
              marketAnalysis: {
                type: "string",
                description: "Análise de mercado",
              },
              nextSteps: {
                type: "array",
                items: { type: "string" },
                description: "Próximos passos para fechar a venda",
              },
            },
            required: [
              "title",
              "professionalDescription",
              "sellingStrategy",
              "keyDifferentials",
              "recommendedPrice",
              "priceJustification",
              "callToAction",
              "targetAudience",
              "marketAnalysis",
              "nextSteps",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the response
    const content = response.choices[0].message.content;
    if (typeof content !== "string") {
      throw new Error("Invalid response format from LLM");
    }

    const offer = JSON.parse(content) as GeneratedOffer;
    return offer;
  } catch (error) {
    console.error("Error generating offer:", error);
    throw new Error("Failed to generate property offer. Please try again.");
  }
}

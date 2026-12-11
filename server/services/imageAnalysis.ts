import { invokeLLM } from "../_core/llm";

export interface ExtractedPropertyData {
  type?: "residential" | "commercial" | "land" | "mixed";
  estimatedPrice?: number;
  location?: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  description?: string;
  features: string[];
  confidence: number; // 0-100
  analysisNotes: string;
}

/**
 * Analyze a property image and extract key details
 * Uses LLM vision to identify property characteristics
 */
export async function analyzePropertyImage(
  imageUrl: string
): Promise<ExtractedPropertyData> {
  const prompt = `Você é um especialista em análise de imóveis. Analise esta imagem de propriedade e extraia as seguintes informações:

1. **Tipo de Imóvel**: Identifique se é residencial, comercial, terreno ou misto
2. **Características Visíveis**: Liste todas as características visíveis (piscina, garagem, jardim, varanda, etc)
3. **Estimativa de Tamanho**: Estime o tamanho aproximado da propriedade em m²
4. **Quartos e Banheiros**: Estime a quantidade aproximada de quartos e banheiros
5. **Descrição**: Descreva o que você vê na imagem
6. **Localização**: Se possível, identifique características que indicam a localização (bairro, tipo de região)
7. **Condição**: Avalie o estado de conservação do imóvel
8. **Confiança**: Indique seu nível de confiança na análise (0-100)

Responda em JSON com a seguinte estrutura:
{
  "type": "residential" | "commercial" | "land" | "mixed" (ou null se não conseguir determinar),
  "estimatedPrice": número em reais (ou null se não conseguir estimar),
  "location": "descrição da localização ou null",
  "bedrooms": número (ou null),
  "bathrooms": número (ou null),
  "area": número em m² (ou null),
  "description": "descrição do que vê na imagem",
  "features": ["lista", "de", "características", "visíveis"],
  "confidence": número de 0 a 100,
  "analysisNotes": "observações adicionais sobre a análise"
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em análise de imóveis com experiência em avaliação de propriedades. Analise imagens de imóveis e extraia informações precisas. Sempre responda em JSON válido.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
                detail: "high",
              },
            },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "property_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              type: {
                type: ["string", "null"],
                enum: ["residential", "commercial", "land", "mixed", null],
                description: "Tipo de imóvel",
              },
              estimatedPrice: {
                type: ["number", "null"],
                description: "Estimativa de preço em reais",
              },
              location: {
                type: ["string", "null"],
                description: "Descrição da localização",
              },
              bedrooms: {
                type: ["integer", "null"],
                description: "Quantidade estimada de quartos",
              },
              bathrooms: {
                type: ["integer", "null"],
                description: "Quantidade estimada de banheiros",
              },
              area: {
                type: ["number", "null"],
                description: "Área estimada em m²",
              },
              description: {
                type: "string",
                description: "Descrição do que vê na imagem",
              },
              features: {
                type: "array",
                items: { type: "string" },
                description: "Características visíveis do imóvel",
              },
              confidence: {
                type: "integer",
                minimum: 0,
                maximum: 100,
                description: "Nível de confiança da análise (0-100)",
              },
              analysisNotes: {
                type: "string",
                description: "Observações adicionais sobre a análise",
              },
            },
            required: [
              "type",
              "estimatedPrice",
              "location",
              "bedrooms",
              "bathrooms",
              "area",
              "description",
              "features",
              "confidence",
              "analysisNotes",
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

    const analysis = JSON.parse(content) as ExtractedPropertyData;

    // Ensure features is always an array
    if (!Array.isArray(analysis.features)) {
      analysis.features = [];
    }

    return analysis;
  } catch (error) {
    console.error("Error analyzing property image:", error);
    throw new Error("Failed to analyze property image. Please try again.");
  }
}

/**
 * Analyze multiple property images and extract combined data
 * Useful for getting a comprehensive view from multiple angles
 */
export async function analyzeMultiplePropertyImages(
  imageUrls: string[]
): Promise<ExtractedPropertyData> {
  if (imageUrls.length === 0) {
    throw new Error("At least one image URL is required");
  }

  if (imageUrls.length === 1) {
    return analyzePropertyImage(imageUrls[0]);
  }

  const prompt = `Você é um especialista em análise de imóveis. Analise estas ${imageUrls.length} imagens de uma propriedade e extraia as informações consolidadas:

1. **Tipo de Imóvel**: Identifique o tipo baseado em todas as imagens
2. **Características Consolidadas**: Liste todas as características visíveis em qualquer imagem
3. **Estimativa de Tamanho**: Estime o tamanho total aproximado
4. **Quartos e Banheiros**: Estime a quantidade baseado no que vê
5. **Descrição Consolidada**: Descreva a propriedade como um todo
6. **Localização**: Se possível, identifique a localização
7. **Confiança**: Indique seu nível de confiança (0-100)

Responda em JSON com a mesma estrutura anterior.`;

  try {
    const imageContent = imageUrls.map((url) => ({
      type: "image_url" as const,
      image_url: {
        url,
        detail: "high" as const,
      },
    }));

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em análise de imóveis. Analise múltiplas imagens e extraia informações consolidadas. Sempre responda em JSON válido.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            ...imageContent,
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "property_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              type: {
                type: ["string", "null"],
                enum: ["residential", "commercial", "land", "mixed", null],
              },
              estimatedPrice: {
                type: ["number", "null"],
              },
              location: {
                type: ["string", "null"],
              },
              bedrooms: {
                type: ["integer", "null"],
              },
              bathrooms: {
                type: ["integer", "null"],
              },
              area: {
                type: ["number", "null"],
              },
              description: {
                type: "string",
              },
              features: {
                type: "array",
                items: { type: "string" },
              },
              confidence: {
                type: "integer",
                minimum: 0,
                maximum: 100,
              },
              analysisNotes: {
                type: "string",
              },
            },
            required: [
              "type",
              "estimatedPrice",
              "location",
              "bedrooms",
              "bathrooms",
              "area",
              "description",
              "features",
              "confidence",
              "analysisNotes",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    if (typeof content !== "string") {
      throw new Error("Invalid response format from LLM");
    }

    const analysis = JSON.parse(content) as ExtractedPropertyData;

    if (!Array.isArray(analysis.features)) {
      analysis.features = [];
    }

    return analysis;
  } catch (error) {
    console.error("Error analyzing multiple property images:", error);
    throw new Error("Failed to analyze property images. Please try again.");
  }
}

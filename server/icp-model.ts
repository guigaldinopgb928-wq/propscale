/**
 * ICP (Ideal Customer Profile) Modeling for Real Estate Agents
 */

export interface AgentICP {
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

export interface PromptTemplate {
  id: string;
  mode: string;
  name: string;
  description: string;
  systemPrompt: string;
  userPromptTemplate: string;
  variationPatterns: string[];
  version: number;
}

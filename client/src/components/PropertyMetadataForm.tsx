import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export interface PropertyMetadata {
  type: "residential" | "commercial" | "land" | "mixed";
  price: number;
  location: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  description?: string;
  features: string[];
}

interface PropertyMetadataFormProps {
  onSubmit: (metadata: PropertyMetadata) => void;
  isLoading?: boolean;
  onAnalyzeImage?: (imageUrl: string) => Promise<void>;
  isAnalyzingImage?: boolean;
  analysisConfidence?: number;
}

const propertyTypes = [
  { value: "residential", label: "Residencial" },
  { value: "commercial", label: "Comercial" },
  { value: "land", label: "Terreno" },
  { value: "mixed", label: "Misto" },
];

const commonFeatures = [
  "Piscina",
  "Garagem",
  "Jardim",
  "Ar condicionado",
  "Aquecedor",
  "Churrasqueira",
  "Varanda",
  "Closet",
  "Espelho d'água",
  "Segurança 24h",
  "Portaria",
  "Elevador",
];

export function PropertyMetadataForm({ 
  onSubmit, 
  isLoading = false,
  onAnalyzeImage,
  isAnalyzingImage = false,
  analysisConfidence
}: PropertyMetadataFormProps) {
  const [formData, setFormData] = useState<PropertyMetadata>({
    type: "residential",
    price: 0,
    location: "",
    bedrooms: 3,
    bathrooms: 2,
    area: 0,
    description: "",
    features: [],
  });

  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const handleChange = (field: keyof PropertyMetadata, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) => {
      const updated = prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature];
      handleChange("features", updated);
      return updated;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location || formData.price === 0) {
      alert("Por favor, preencha localização e preço");
      return;
    }
    onSubmit({
      ...formData,
      features: selectedFeatures,
    });
  };

  return (
    <Card className="w-full p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Dados do Imóvel</h3>
          {analysisConfidence !== undefined && (
            <div className="text-sm">
              <span className="text-gray-600">Confiança: </span>
              <span className={`font-semibold ${
                analysisConfidence >= 80 ? 'text-green-600' :
                analysisConfidence >= 60 ? 'text-yellow-600' :
                'text-orange-600'
              }`}>
                {analysisConfidence}%
              </span>
            </div>
          )}
        </div>

        {/* Tipo de Imóvel */}
        <div className="space-y-2">
          <Label htmlFor="type">Tipo de Imóvel *</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => handleChange("type", value)}
          >
            <SelectTrigger id="type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {propertyTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Localização */}
        <div className="space-y-2">
          <Label htmlFor="location">Localização *</Label>
          <Input
            id="location"
            placeholder="Ex: Rua das Flores, 123 - São Paulo, SP"
            value={formData.location}
            onChange={(e) => handleChange("location", e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* Preço */}
        <div className="space-y-2">
          <Label htmlFor="price">Preço (R$) *</Label>
          <Input
            id="price"
            type="number"
            placeholder="Ex: 500000"
            value={formData.price || ""}
            onChange={(e) => handleChange("price", parseFloat(e.target.value))}
            disabled={isLoading}
          />
        </div>

        {/* Área */}
        <div className="space-y-2">
          <Label htmlFor="area">Área (m²)</Label>
          <Input
            id="area"
            type="number"
            placeholder="Ex: 150"
            value={formData.area || ""}
            onChange={(e) => handleChange("area", parseFloat(e.target.value))}
            disabled={isLoading}
          />
        </div>

        {/* Quartos e Banheiros */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="bedrooms">Quartos</Label>
            <Input
              id="bedrooms"
              type="number"
              placeholder="Ex: 3"
              value={formData.bedrooms || ""}
              onChange={(e) => handleChange("bedrooms", parseInt(e.target.value))}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bathrooms">Banheiros</Label>
            <Input
              id="bathrooms"
              type="number"
              placeholder="Ex: 2"
              value={formData.bathrooms || ""}
              onChange={(e) => handleChange("bathrooms", parseInt(e.target.value))}
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Descrição */}
        <div className="space-y-2">
          <Label htmlFor="description">Descrição Adicional</Label>
          <Textarea
            id="description"
            placeholder="Descreva características especiais do imóvel..."
            value={formData.description || ""}
            onChange={(e) => handleChange("description", e.target.value)}
            disabled={isLoading}
            rows={3}
          />
        </div>

        {/* Características */}
        <div className="space-y-3">
          <Label>Características</Label>
          <div className="grid grid-cols-2 gap-2">
            {commonFeatures.map((feature) => (
              <button
                key={feature}
                type="button"
                onClick={() => toggleFeature(feature)}
                disabled={isLoading}
                className={`p-2 rounded border text-sm transition-colors ${
                  selectedFeatures.includes(feature)
                    ? "bg-black text-white border-black"
                    : "bg-white text-black border-gray-300 hover:border-gray-400"
                }`}
              >
                {feature}
              </button>
            ))}
          </div>
        </div>

        {onAnalyzeImage && (
          <Button
            type="button"
            onClick={() => onAnalyzeImage("")}
            variant="outline"
            className="w-full"
            disabled={isAnalyzingImage || isLoading}
          >
            {isAnalyzingImage ? "Analisando imagem..." : "Analisar Imagem"}
          </Button>
        )}

        <Button type="submit" className="w-full" disabled={isLoading || isAnalyzingImage}>
          {isLoading ? "Gerando oferta..." : "Gerar Oferta"}
        </Button>
      </form>
    </Card>
  );
}

export interface DiagnosisRecommendation {
  immediate: string;
  organic: string;
  chemical: string;
  prevention: string;
}

export interface DiagnosisResult {
  disease: string;
  scientificName: string;
  crop: string;
  severity: 'High' | 'Moderate' | 'Low' | 'Healthy' | string;
  confidence: number;
  symptoms: string[];
  recommendation: DiagnosisRecommendation;
  environmentalRiskFactors?: string[];
  imagePreview?: string;
  id?: string;
  createdAt?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface RegionalAdvisoryResult {
  summary: string;
  sources: GroundingSource[];
  location: string;
}

export interface MapsResult {
  summary: string;
  places: GroundingSource[];
  location: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'model';
  content: string;
  timestamp: string;
  modelUsed?: string;
}

export interface FieldNote {
  id?: string;
  locationName: string;
  lat?: number;
  lon?: number;
  note: string;
  createdAt: string;
}

export interface Diagnosis {
  id: string;
  patientId: string;
  diagnosis: string;
  conditions: string[];
  reasoning: string;
  recommendations: string[];
  confidence: number;
  createdAt: string;
}

export interface DiagnosisResult {
  diagnosis: string;
  conditions: string[];
  reasoning: string;
  recommendations: string[];
}


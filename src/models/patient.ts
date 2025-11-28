export interface Patient {
  id: string;
  name: string;
  dateOfBirth: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface MedicalHistory {
  id: string;
  patientId: string;
  condition: string;
  symptoms: string;
  date: string;
  notes?: string;
}

export interface PatientMatch {
  patient: Patient;
  similarity: number;
}


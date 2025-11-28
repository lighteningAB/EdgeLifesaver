import {getDatabase} from './db';
import {Diagnosis} from '../models/diagnosis';

export const saveDiagnosis = async (
  patientId: string,
  diagnosis: string,
  conditions: string[],
  reasoning: string,
  recommendations: string[],
  confidence: number
): Promise<Diagnosis> => {
  const db = getDatabase();
  const id = `diagnosis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();

  const diagnosisRecord: Diagnosis = {
    id,
    patientId,
    diagnosis,
    conditions,
    reasoning,
    recommendations,
    confidence,
    createdAt: now,
  };

  db.execute(
    `INSERT INTO diagnoses (id, patientId, diagnosis, conditions, reasoning, recommendations, confidence, createdAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      patientId,
      diagnosis,
      JSON.stringify(conditions),
      reasoning,
      JSON.stringify(recommendations),
      confidence,
      now,
    ]
  );

  return diagnosisRecord;
};

export const getDiagnosesByPatient = async (
  patientId: string
): Promise<Diagnosis[]> => {
  const db = getDatabase();
  const result = db.execute(
    'SELECT * FROM diagnoses WHERE patientId = ? ORDER BY createdAt DESC',
    [patientId]
  );

  if (result.rows) {
    const diagnoses: Diagnosis[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      diagnoses.push({
        ...row,
        conditions: typeof row.conditions === 'string' 
          ? JSON.parse(row.conditions) 
          : row.conditions,
        recommendations: typeof row.recommendations === 'string'
          ? JSON.parse(row.recommendations)
          : row.recommendations,
      } as Diagnosis);
    }
    return diagnoses;
  }

  return [];
};


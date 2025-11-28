import {getDatabase} from './db';
import {Patient, MedicalHistory} from '../models/patient';
import {fuzzyMatchPatients} from '../utils/fuzzyMatch';

export const createPatient = async (
  name: string,
  dateOfBirth: string
): Promise<Patient> => {
  const db = getDatabase();
  const id = `patient_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = new Date().toISOString();

  const patient: Patient = {
    id,
    name,
    dateOfBirth,
    createdAt: now,
    updatedAt: now,
  };

  db.execute(
    'INSERT INTO patients (id, name, dateOfBirth, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
    [id, name, dateOfBirth, now, now]
  );

  return patient;
};

export const getPatientById = async (id: string): Promise<Patient | null> => {
  const db = getDatabase();
  const result = db.execute('SELECT * FROM patients WHERE id = ?', [id]);

  if (result.rows && result.rows.length > 0) {
    return result.rows.item(0) as Patient;
  }

  return null;
};

export const getAllPatients = async (): Promise<Patient[]> => {
  const db = getDatabase();
  const result = db.execute('SELECT * FROM patients ORDER BY createdAt DESC');

  if (result.rows) {
    const patients: Patient[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      patients.push(result.rows.item(i) as Patient);
    }
    return patients;
  }

  return [];
};

export const findMatchingPatients = async (
  name: string,
  dateOfBirth: string
): Promise<Array<{patient: Patient; similarity: number}>> => {
  const allPatients = await getAllPatients();
  return fuzzyMatchPatients(allPatients, name, dateOfBirth);
};

export const addMedicalHistory = async (
  patientId: string,
  condition: string,
  symptoms: string,
  date: string,
  notes?: string
): Promise<MedicalHistory> => {
  const db = getDatabase();
  const id = `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const history: MedicalHistory = {
    id,
    patientId,
    condition,
    symptoms,
    date,
    notes,
  };

  db.execute(
    'INSERT INTO medical_history (id, patientId, condition, symptoms, date, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [id, patientId, condition, symptoms, date, notes || null]
  );

  return history;
};

export const getMedicalHistory = async (
  patientId: string
): Promise<MedicalHistory[]> => {
  const db = getDatabase();
  const result = db.execute(
    'SELECT * FROM medical_history WHERE patientId = ? ORDER BY date DESC',
    [patientId]
  );

  if (result.rows) {
    const history: MedicalHistory[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      history.push(result.rows.item(i) as MedicalHistory);
    }
    return history;
  }

  return [];
};


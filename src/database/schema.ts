export const CREATE_PATIENTS_TABLE = `
  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    dateOfBirth TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );
`;

export const CREATE_MEDICAL_HISTORY_TABLE = `
  CREATE TABLE IF NOT EXISTS medical_history (
    id TEXT PRIMARY KEY,
    patientId TEXT NOT NULL,
    condition TEXT NOT NULL,
    symptoms TEXT NOT NULL,
    date TEXT NOT NULL,
    notes TEXT,
    FOREIGN KEY (patientId) REFERENCES patients(id) ON DELETE CASCADE
  );
`;

export const CREATE_DIAGNOSES_TABLE = `
  CREATE TABLE IF NOT EXISTS diagnoses (
    id TEXT PRIMARY KEY,
    patientId TEXT NOT NULL,
    diagnosis TEXT NOT NULL,
    conditions TEXT NOT NULL,
    reasoning TEXT NOT NULL,
    recommendations TEXT NOT NULL,
    confidence REAL NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (patientId) REFERENCES patients(id) ON DELETE CASCADE
  );
`;

export const CREATE_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);',
  'CREATE INDEX IF NOT EXISTS idx_patients_dob ON patients(dateOfBirth);',
  'CREATE INDEX IF NOT EXISTS idx_medical_history_patient ON medical_history(patientId);',
  'CREATE INDEX IF NOT EXISTS idx_diagnoses_patient ON diagnoses(patientId);',
];


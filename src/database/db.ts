import {open} from 'react-native-quick-sqlite';
import {
  CREATE_PATIENTS_TABLE,
  CREATE_MEDICAL_HISTORY_TABLE,
  CREATE_DIAGNOSES_TABLE,
  CREATE_INDEXES,
} from './schema';

let db: ReturnType<typeof open> | null = null;

export const initializeDatabase = async (): Promise<void> => {
  try {
    db = open({
      name: 'EdgeLifesaverDB',
      location: 'default',
    });

    // Create tables
    db.execute(CREATE_PATIENTS_TABLE);
    db.execute(CREATE_MEDICAL_HISTORY_TABLE);
    db.execute(CREATE_DIAGNOSES_TABLE);

    // Create indexes
    CREATE_INDEXES.forEach(index => {
      db?.execute(index);
    });

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
};

export const closeDatabase = () => {
  if (db) {
    db.close();
    db = null;
  }
};


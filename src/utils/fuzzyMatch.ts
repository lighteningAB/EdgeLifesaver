import Fuse from 'fuse.js';
import {Patient, PatientMatch} from '../models/patient';

export interface FuzzyMatchOptions {
  threshold?: number; // 0-1, default 0.8
  keys?: string[];
}

/**
 * Calculate similarity between two dates (YYYY-MM-DD format)
 */
export const dateSimilarity = (date1: string, date2: string): number => {
  if (date1 === date2) return 1.0;

  const d1 = new Date(date1);
  const d2 = new Date(date2);

  if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 0;

  // Calculate days difference
  const diffTime = Math.abs(d1.getTime() - d2.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  // If within 30 days, consider it similar (for typos/format differences)
  if (diffDays <= 30) {
    return 1 - diffDays / 30;
  }

  return 0;
};

/**
 * Fuzzy match patients by name and date of birth
 */
export const fuzzyMatchPatients = (
  patients: Patient[],
  searchName: string,
  searchDOB: string,
  options: FuzzyMatchOptions = {}
): PatientMatch[] => {
  const {threshold = 0.8} = options;

  if (patients.length === 0) return [];

  // Use Fuse.js for name matching
  const fuse = new Fuse(patients, {
    keys: ['name'],
    threshold: 0.6, // Fuse threshold (0 = exact match, 1 = match anything)
    includeScore: true,
  });

  const nameMatches = fuse.search(searchName);

  // Combine name and DOB similarity
  const combinedMatches: PatientMatch[] = nameMatches
    .map(match => {
      const patient = match.item;
      const nameScore = 1 - (match.score || 0); // Fuse returns 0-1, higher is better
      const dobScore = dateSimilarity(patient.dateOfBirth, searchDOB);

      // Weighted average: 70% name, 30% DOB
      const combinedScore = nameScore * 0.7 + dobScore * 0.3;

      return {
        patient,
        similarity: combinedScore,
      };
    })
    .filter(match => match.similarity >= threshold)
    .sort((a, b) => b.similarity - a.similarity);

  return combinedMatches;
};

/**
 * Extract patient information from text using simple pattern matching
 * This will be enhanced by the LLM agent
 */
export const extractPatientInfo = (text: string): {
  name?: string;
  dateOfBirth?: string;
} => {
  // Simple regex patterns (LLM will do better extraction)
  const namePattern = /(?:patient|name is|named)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i;
  const dobPattern = /(?:born|dob|date of birth|birthday).*?(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i;

  const nameMatch = text.match(namePattern);
  const dobMatch = text.match(dobPattern);

  return {
    name: nameMatch ? nameMatch[1].trim() : undefined,
    dateOfBirth: dobMatch ? dobMatch[1].trim() : undefined,
  };
};


import {searchSNOMEDConcepts, SNOMEDConcept} from './snomedClient';

/**
 * Extract medical terms from user input
 */
export const extractMedicalTerms = (text: string): string[] => {
  // Common medical keywords
  const medicalKeywords = [
    'fever', 'headache', 'cough', 'pain', 'nausea', 'vomiting',
    'diarrhea', 'rash', 'fatigue', 'dizziness', 'chest pain',
    'shortness of breath', 'hypertension', 'diabetes', 'asthma',
    'pneumonia', 'bronchitis', 'influenza', 'common cold',
    'symptom', 'condition', 'disease', 'illness', 'diagnosis'
  ];

  const lowerText = text.toLowerCase();
  const foundTerms: string[] = [];

  medicalKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      foundTerms.push(keyword);
    }
  });

  // Also extract any capitalized medical terms (common pattern)
  const capitalizedTerms = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g);
  if (capitalizedTerms) {
    foundTerms.push(...capitalizedTerms);
  }

  return [...new Set(foundTerms)]; // Remove duplicates
};

/**
 * Map user input to SNOMED CT concepts
 */
export const mapToSNOMED = async (userInput: string): Promise<SNOMEDConcept[]> => {
  const medicalTerms = extractMedicalTerms(userInput);
  
  if (medicalTerms.length === 0) {
    return [];
  }

  const concepts: SNOMEDConcept[] = [];
  
  for (const term of medicalTerms) {
    const snomedConcepts = await searchSNOMEDConcepts(term);
    concepts.push(...snomedConcepts);
  }

  return concepts;
};


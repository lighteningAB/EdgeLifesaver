import {
  createPatient,
  findMatchingPatients,
  getMedicalHistory,
  addMedicalHistory,
} from '../database/patientService';
import {Patient, MedicalHistory} from '../models/patient';

export interface PatientExtraction {
  name: string;
  dateOfBirth: string;
  symptoms?: string;
  condition?: string;
}

export interface DatabaseAgentResult {
  patientId: string;
  isNew: boolean;
  patient: Patient;
  medicalHistory: MedicalHistory[];
}

/**
 * Database Agent
 * 
 * Uses Qwen3 0.6B Q8 (lightweight) to extract patient information
 * and perform fuzzy matching against existing patients.
 */
export class DatabaseAgent {
  private model: any; // Cactus model instance
  private initialized: boolean = false;

  /**
   * Initialize the agent with Cactus model
   */
  async initialize(modelPath: string): Promise<void> {
    try {
      // Initialize Cactus SDK with Qwen3 0.6B Q8 model
      // const { CactusLM } = require('@cactus-compute/cactus-react-native');
      // this.model = await CactusLM.init({
      //   model: modelPath,
      //   n_ctx: 2048,
      //   n_threads: 4,
      // });
      
      this.initialized = true;
      console.log('DatabaseAgent initialized');
    } catch (error) {
      console.error('Error initializing DatabaseAgent:', error);
      throw error;
    }
  }

  /**
   * Extract patient information from user input
   */
  async extractPatientInfo(userInput: string): Promise<PatientExtraction> {
    if (!this.initialized) {
      throw new Error('Agent not initialized. Call initialize() first.');
    }

    const prompt = this.buildExtractionPrompt(userInput);
    const llmResult = await this.queryLLM(prompt);
    return this.parseExtractionResult(llmResult, userInput);
  }

  /**
   * Find or create patient
   */
  async findOrCreatePatient(
    extraction: PatientExtraction,
    confirmedMatch?: Patient
  ): Promise<DatabaseAgentResult> {
    // If user confirmed a match, use that patient
    if (confirmedMatch) {
      const history = await getMedicalHistory(confirmedMatch.id);
      
      // Add new medical history if provided
      if (extraction.symptoms || extraction.condition) {
        await addMedicalHistory(
          confirmedMatch.id,
          extraction.condition || 'Unknown',
          extraction.symptoms || '',
          new Date().toISOString().split('T')[0]
        );
      }

      const updatedHistory = await getMedicalHistory(confirmedMatch.id);

      return {
        patientId: confirmedMatch.id,
        isNew: false,
        patient: confirmedMatch,
        medicalHistory: updatedHistory,
      };
    }

    // Try to find matching patients
    const matches = await findMatchingPatients(
      extraction.name,
      extraction.dateOfBirth
    );

    // Return matches for user confirmation (handled by orchestrator)
    if (matches.length > 0) {
      // For now, return the best match
      // In practice, orchestrator will show modal for confirmation
      const bestMatch = matches[0].patient;
      const history = await getMedicalHistory(bestMatch.id);

      if (extraction.symptoms || extraction.condition) {
        await addMedicalHistory(
          bestMatch.id,
          extraction.condition || 'Unknown',
          extraction.symptoms || '',
          new Date().toISOString().split('T')[0]
        );
      }

      const updatedHistory = await getMedicalHistory(bestMatch.id);

      return {
        patientId: bestMatch.id,
        isNew: false,
        patient: bestMatch,
        medicalHistory: updatedHistory,
      };
    }

    // No match found - create new patient
    const newPatient = await createPatient(
      extraction.name,
      extraction.dateOfBirth
    );

    // Add initial medical history if provided
    if (extraction.symptoms || extraction.condition) {
      await addMedicalHistory(
        newPatient.id,
        extraction.condition || 'Unknown',
        extraction.symptoms || '',
        new Date().toISOString().split('T')[0]
      );
    }

    const history = await getMedicalHistory(newPatient.id);

    return {
      patientId: newPatient.id,
      isNew: true,
      patient: newPatient,
      medicalHistory: history,
    };
  }

  /**
   * Get potential patient matches for user confirmation
   */
  async getPotentialMatches(extraction: PatientExtraction): Promise<Array<{
    patient: Patient;
    similarity: number;
  }>> {
    return await findMatchingPatients(extraction.name, extraction.dateOfBirth);
  }

  private buildExtractionPrompt(userInput: string): string {
    return `Extract patient information from the following medical conversation.

User Input: "${userInput}"

Extract the following information:
1. Patient name (full name)
2. Date of birth (format: YYYY-MM-DD)
3. Current symptoms (if mentioned)
4. Current condition (if mentioned)

Respond with JSON format:
{
  "name": "Patient Name",
  "dateOfBirth": "YYYY-MM-DD",
  "symptoms": "symptom description",
  "condition": "condition name"
}

If information is not available, use null for that field.`;
  }

  private async queryLLM(prompt: string): Promise<string> {
    // Mock LLM query - replace with actual Cactus SDK call
    // if (this.model) {
    //   const result = await this.model.complete(prompt, {
    //     max_tokens: 300,
    //     temperature: 0.2,
    //   });
    //   return result;
    // }

    // Fallback: simple extraction
    const nameMatch = prompt.match(/(?:patient|name is|named)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
    const dobMatch = prompt.match(/(\d{4}-\d{2}-\d{2})/);

    return JSON.stringify({
      name: nameMatch ? nameMatch[1] : 'Unknown Patient',
      dateOfBirth: dobMatch ? dobMatch[1] : '2000-01-01',
      symptoms: prompt.includes('symptom') ? 'Symptoms mentioned' : null,
      condition: prompt.includes('condition') ? 'Condition mentioned' : null,
    });
  }

  private parseExtractionResult(
    llmResult: string,
    fallbackInput: string
  ): PatientExtraction {
    try {
      const parsed = JSON.parse(llmResult);
      
      // Validate required fields
      if (!parsed.name || parsed.name === 'Unknown Patient') {
        throw new Error('Name not found');
      }
      if (!parsed.dateOfBirth) {
        throw new Error('Date of birth not found');
      }

      return {
        name: parsed.name,
        dateOfBirth: parsed.dateOfBirth,
        symptoms: parsed.symptoms || undefined,
        condition: parsed.condition || undefined,
      };
    } catch (error) {
      console.error('Error parsing extraction result:', error);
      
      // Fallback extraction
      const nameMatch = fallbackInput.match(/(?:patient|name is|named)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
      const dobMatch = fallbackInput.match(/(\d{4}-\d{2}-\d{2})/);

      return {
        name: nameMatch ? nameMatch[1] : 'Unknown Patient',
        dateOfBirth: dobMatch ? dobMatch[1] : new Date().toISOString().split('T')[0],
        symptoms: fallbackInput.includes('symptom') ? 'Symptoms mentioned' : undefined,
        condition: fallbackInput.includes('condition') ? 'Condition mentioned' : undefined,
      };
    }
  }
}


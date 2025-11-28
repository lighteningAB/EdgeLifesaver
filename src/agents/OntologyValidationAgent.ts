import {validateSNOMEDTerm} from '../ontology/snomedClient';

export interface ValidationResult {
  isValid: boolean;
  reason?: string;
}

/**
 * Ontology Validation Agent
 * 
 * Uses Qwen3 0.6B Q8 (lightweight) to validate if user input
 * can be solved using SNOMED CT ontology.
 */
export class OntologyValidationAgent {
  private model: any; // Cactus model instance
  private initialized: boolean = false;

  /**
   * Initialize the agent with Cactus model
   */
  async initialize(modelPath: string): Promise<void> {
    try {
      // Initialize Cactus SDK with Qwen3 0.6B Q8 model
      // Note: Actual Cactus SDK API may vary
      // const { CactusLM } = require('@cactus-compute/cactus-react-native');
      // this.model = await CactusLM.init({
      //   model: modelPath,
      //   n_ctx: 2048,
      //   n_threads: 4,
      // });
      
      // For now, using mock implementation
      this.initialized = true;
      console.log('OntologyValidationAgent initialized');
    } catch (error) {
      console.error('Error initializing OntologyValidationAgent:', error);
      throw error;
    }
  }

  /**
   * Validate if the user input can be addressed using SNOMED CT
   */
  async validate(userInput: string): Promise<ValidationResult> {
    if (!this.initialized) {
      throw new Error('Agent not initialized. Call initialize() first.');
    }

    try {
      // Extract medical terms from input
      const medicalTerms = this.extractMedicalTerms(userInput);

      if (medicalTerms.length === 0) {
        return {
          isValid: false,
          reason: 'No medical terms detected in your input. Please provide information about symptoms, conditions, or medical concerns.',
        };
      }

      // Check if terms can be mapped to SNOMED CT
      const validationPromises = medicalTerms.map(term => validateSNOMEDTerm(term));
      const validationResults = await Promise.all(validationPromises);

      const invalidTerms = validationResults.filter(r => !r.isValid);

      if (invalidTerms.length > 0) {
        return {
          isValid: false,
          reason: invalidTerms[0].reason || 'Some terms cannot be addressed using medical ontology.',
        };
      }

      // Use LLM for more sophisticated validation
      const prompt = this.buildValidationPrompt(userInput, medicalTerms);
      const llmResult = await this.queryLLM(prompt);

      return this.parseValidationResult(llmResult);
    } catch (error) {
      console.error('Error in validation:', error);
      return {
        isValid: false,
        reason: 'An error occurred while validating your input. Please try again.',
      };
    }
  }

  private extractMedicalTerms(input: string): string[] {
    const medicalKeywords = [
      'fever', 'headache', 'cough', 'pain', 'nausea', 'vomiting',
      'diarrhea', 'rash', 'fatigue', 'dizziness', 'chest pain',
      'shortness of breath', 'symptom', 'condition', 'disease',
      'illness', 'diagnosis', 'treatment', 'medication'
    ];

    const lowerInput = input.toLowerCase();
    return medicalKeywords.filter(keyword => lowerInput.includes(keyword));
  }

  private buildValidationPrompt(userInput: string, medicalTerms: string[]): string {
    return `You are a medical ontology validation system. Determine if the following user input can be addressed using SNOMED CT medical ontology.

User Input: "${userInput}"

Detected Medical Terms: ${medicalTerms.join(', ')}

Respond with JSON format:
{
  "isValid": true/false,
  "reason": "brief explanation"
}

The input is valid if it contains medical symptoms, conditions, or health-related concerns that can be mapped to SNOMED CT concepts.`;
  }

  private async queryLLM(prompt: string): Promise<string> {
    // Mock LLM query - replace with actual Cactus SDK call
    // if (this.model) {
    //   const result = await this.model.complete(prompt, {
    //     max_tokens: 200,
    //     temperature: 0.3,
    //   });
    //   return result;
    // }

    // Fallback: simple rule-based validation
    const hasMedicalTerms = prompt.toLowerCase().includes('symptom') ||
                           prompt.toLowerCase().includes('condition') ||
                           prompt.toLowerCase().includes('pain') ||
                           prompt.toLowerCase().includes('fever');

    return JSON.stringify({
      isValid: hasMedicalTerms,
      reason: hasMedicalTerms
        ? 'Input contains medical terms that can be addressed.'
        : 'Input does not contain clear medical terms.',
    });
  }

  private parseValidationResult(llmResult: string): ValidationResult {
    try {
      const parsed = JSON.parse(llmResult);
      return {
        isValid: parsed.isValid === true,
        reason: parsed.reason,
      };
    } catch (error) {
      // Fallback parsing
      const isValid = llmResult.toLowerCase().includes('"isValid": true') ||
                     llmResult.toLowerCase().includes('valid: true');
      
      return {
        isValid,
        reason: isValid ? undefined : 'Unable to validate input format.',
      };
    }
  }
}


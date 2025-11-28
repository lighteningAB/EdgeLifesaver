import {mapSymptomsToSNOMED, getConceptRelationships} from '../ontology/snomedClient';
import {MedicalHistory} from '../models/patient';
import {DiagnosisResult} from '../models/diagnosis';

/**
 * Ontology Diagnosis Agent
 * 
 * Uses Qwen3 4B Q4 (complex reasoning) to generate diagnosis
 * using SNOMED CT ontology and patient medical history.
 */
export class OntologyDiagnosisAgent {
  private model: any; // Cactus model instance
  private initialized: boolean = false;

  /**
   * Initialize the agent with Cactus model
   */
  async initialize(modelPath: string): Promise<void> {
    try {
      // Initialize Cactus SDK with Qwen3 4B Q4 model (larger model for complex reasoning)
      // const { CactusLM } = require('@cactus-compute/cactus-react-native');
      // this.model = await CactusLM.init({
      //   model: modelPath,
      //   n_ctx: 4096, // Larger context for complex reasoning
      //   n_threads: 4,
      // });
      
      this.initialized = true;
      console.log('OntologyDiagnosisAgent initialized');
    } catch (error) {
      console.error('Error initializing OntologyDiagnosisAgent:', error);
      throw error;
    }
  }

  /**
   * Generate diagnosis based on patient history and current symptoms
   */
  async generateDiagnosis(
    currentSymptoms: string,
    medicalHistory: MedicalHistory[]
  ): Promise<DiagnosisResult> {
    if (!this.initialized) {
      throw new Error('Agent not initialized. Call initialize() first.');
    }

    try {
      // Map symptoms to SNOMED CT concepts
      const symptomList = this.extractSymptoms(currentSymptoms);
      const snomedConcepts = await mapSymptomsToSNOMED(symptomList);

      // Build context from medical history
      const historyContext = this.buildHistoryContext(medicalHistory);

      // Generate diagnosis using LLM with SNOMED CT context
      const prompt = this.buildDiagnosisPrompt(
        currentSymptoms,
        historyContext,
        snomedConcepts
      );

      const llmResult = await this.queryLLM(prompt);
      return this.parseDiagnosisResult(llmResult);
    } catch (error) {
      console.error('Error generating diagnosis:', error);
      throw error;
    }
  }

  private extractSymptoms(text: string): string[] {
    const symptomKeywords = [
      'fever', 'headache', 'cough', 'pain', 'nausea', 'vomiting',
      'diarrhea', 'rash', 'fatigue', 'dizziness', 'chest pain',
      'shortness of breath', 'sore throat', 'runny nose', 'congestion'
    ];

    const lowerText = text.toLowerCase();
    return symptomKeywords.filter(keyword => lowerText.includes(keyword));
  }

  private buildHistoryContext(history: MedicalHistory[]): string {
    if (history.length === 0) {
      return 'No previous medical history available.';
    }

    return history
      .map(h => `${h.condition}: ${h.symptoms} (${h.date})`)
      .join('\n');
  }

  private buildDiagnosisPrompt(
    currentSymptoms: string,
    historyContext: string,
    snomedConcepts: any[]
  ): string {
    return `You are a medical diagnosis system using SNOMED CT ontology.

Patient's Current Symptoms: "${currentSymptoms}"

Medical History:
${historyContext}

SNOMED CT Concepts Identified: ${snomedConcepts.map(c => c.term).join(', ')}

Based on the symptoms, medical history, and SNOMED CT ontology relationships, provide a diagnosis.

Respond with JSON format:
{
  "diagnosis": "Primary diagnosis",
  "conditions": ["condition1", "condition2"],
  "reasoning": "Detailed explanation of how symptoms and history lead to this diagnosis, referencing SNOMED CT relationships",
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"]
}

Be thorough in your reasoning, explaining the medical logic and SNOMED CT concept relationships that support the diagnosis.`;
  }

  private async queryLLM(prompt: string): Promise<string> {
    // Mock LLM query - replace with actual Cactus SDK call
    // if (this.model) {
    //   const result = await this.model.complete(prompt, {
    //     max_tokens: 1000,
    //     temperature: 0.3, // Lower temperature for more consistent medical reasoning
    //   });
    //   return result;
    // }

    // Fallback: simple rule-based diagnosis
    const lowerPrompt = prompt.toLowerCase();
    let diagnosis = 'General medical condition';
    let conditions: string[] = [];
    let reasoning = 'Based on the symptoms provided,';
    let recommendations: string[] = [];

    if (lowerPrompt.includes('fever') && lowerPrompt.includes('cough')) {
      diagnosis = 'Respiratory infection';
      conditions = ['Acute respiratory infection', 'Fever'];
      reasoning = 'The combination of fever and cough suggests a respiratory infection. This is consistent with common viral or bacterial respiratory conditions.';
      recommendations = [
        'Rest and hydration',
        'Monitor temperature',
        'Consider over-the-counter fever reducers if needed',
        'Seek medical attention if symptoms worsen or persist beyond 3-5 days'
      ];
    } else if (lowerPrompt.includes('headache')) {
      diagnosis = 'Headache';
      conditions = ['Headache'];
      reasoning = 'Headache can have various causes including tension, migraine, or secondary to other conditions.';
      recommendations = [
        'Rest in a quiet, dark room',
        'Stay hydrated',
        'Consider over-the-counter pain relief',
        'Monitor for other symptoms'
      ];
    } else {
      reasoning = 'Based on the symptoms provided, a general medical evaluation is recommended.';
      recommendations = [
        'Monitor symptoms',
        'Maintain hydration',
        'Rest as needed',
        'Consult with healthcare provider for persistent symptoms'
      ];
    }

    return JSON.stringify({
      diagnosis,
      conditions,
      reasoning,
      recommendations,
    });
  }

  private parseDiagnosisResult(llmResult: string): DiagnosisResult {
    try {
      const parsed = JSON.parse(llmResult);
      
      return {
        diagnosis: parsed.diagnosis || 'Unable to determine diagnosis',
        conditions: Array.isArray(parsed.conditions) ? parsed.conditions : [],
        reasoning: parsed.reasoning || 'Diagnosis based on provided symptoms and history.',
        recommendations: Array.isArray(parsed.recommendations) 
          ? parsed.recommendations 
          : ['Consult with healthcare provider'],
      };
    } catch (error) {
      console.error('Error parsing diagnosis result:', error);
      
      // Fallback result
      return {
        diagnosis: 'General medical condition',
        conditions: [],
        reasoning: 'Unable to parse diagnosis result. Please consult with a healthcare provider.',
        recommendations: ['Consult with healthcare provider for proper diagnosis'],
      };
    }
  }
}


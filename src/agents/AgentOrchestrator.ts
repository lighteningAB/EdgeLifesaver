import {OntologyValidationAgent, ValidationResult} from './OntologyValidationAgent';
import {DatabaseAgent, DatabaseAgentResult, PatientExtraction} from './DatabaseAgent';
import {OntologyDiagnosisAgent} from './OntologyDiagnosisAgent';
import {DiagnosisResult} from '../models/diagnosis';
import {Patient} from '../models/patient';
import {saveDiagnosis} from '../database/diagnosisService';

export interface OrchestratorState {
  currentStep: 'validation' | 'database' | 'diagnosis' | 'complete' | 'error';
  validationResult?: ValidationResult;
  patientExtraction?: PatientExtraction;
  databaseResult?: DatabaseAgentResult;
  diagnosisResult?: DiagnosisResult;
  pendingPatientMatches?: Array<{patient: Patient; similarity: number}>;
  error?: string;
}

export type PatientConfirmationCallback = (
  matches: Array<{patient: Patient; similarity: number}>
) => Promise<Patient | null>;

/**
 * Agent Orchestrator
 * 
 * Manages the sequential pipeline of agents and coordinates
 * user interactions between agents.
 */
export class AgentOrchestrator {
  private validationAgent: OntologyValidationAgent;
  private databaseAgent: DatabaseAgent;
  private diagnosisAgent: OntologyDiagnosisAgent;
  private state: OrchestratorState;
  private patientConfirmationCallback?: PatientConfirmationCallback;

  constructor() {
    this.validationAgent = new OntologyValidationAgent();
    this.databaseAgent = new DatabaseAgent();
    this.diagnosisAgent = new OntologyDiagnosisAgent();
    this.state = {
      currentStep: 'validation',
    };
  }

  /**
   * Initialize all agents with their respective models
   */
  async initialize(
    validationModelPath: string,
    databaseModelPath: string,
    diagnosisModelPath: string
  ): Promise<void> {
    try {
      await Promise.all([
        this.validationAgent.initialize(validationModelPath),
        this.databaseAgent.initialize(databaseModelPath),
        this.diagnosisAgent.initialize(diagnosisModelPath),
      ]);
      console.log('All agents initialized successfully');
    } catch (error) {
      console.error('Error initializing agents:', error);
      throw error;
    }
  }

  /**
   * Set callback for patient confirmation
   */
  setPatientConfirmationCallback(callback: PatientConfirmationCallback) {
    this.patientConfirmationCallback = callback;
  }

  /**
   * Process user input through the agent pipeline
   */
  async processInput(userInput: string): Promise<OrchestratorState> {
    try {
      // Step 1: Validation
      this.state.currentStep = 'validation';
      const validationResult = await this.validationAgent.validate(userInput);
      this.state.validationResult = validationResult;

      if (!validationResult.isValid) {
        this.state.currentStep = 'error';
        this.state.error = validationResult.reason || 'Input validation failed';
        return this.state;
      }

      // Step 2: Database operations
      this.state.currentStep = 'database';
      const patientExtraction = await this.databaseAgent.extractPatientInfo(userInput);
      this.state.patientExtraction = patientExtraction;

      // Check for potential matches
      const matches = await this.databaseAgent.getPotentialMatches(patientExtraction);

      let confirmedPatient: Patient | null = null;

      if (matches.length > 0 && this.patientConfirmationCallback) {
        // Request user confirmation
        this.state.pendingPatientMatches = matches;
        confirmedPatient = await this.patientConfirmationCallback(matches);
      }

      const databaseResult = await this.databaseAgent.findOrCreatePatient(
        patientExtraction,
        confirmedPatient || undefined
      );
      this.state.databaseResult = databaseResult;

      // Step 3: Diagnosis generation
      this.state.currentStep = 'diagnosis';
      const currentSymptoms = patientExtraction.symptoms || userInput;
      const diagnosisResult = await this.diagnosisAgent.generateDiagnosis(
        currentSymptoms,
        databaseResult.medicalHistory
      );
      this.state.diagnosisResult = diagnosisResult;

      // Save diagnosis to database
      try {
        await saveDiagnosis(
          databaseResult.patientId,
          diagnosisResult.diagnosis,
          diagnosisResult.conditions,
          diagnosisResult.reasoning,
          diagnosisResult.recommendations,
          0.8 // Default confidence, can be enhanced
        );
      } catch (error) {
        console.error('Error saving diagnosis:', error);
        // Continue even if save fails
      }

      // Complete
      this.state.currentStep = 'complete';
      return this.state;
    } catch (error) {
      console.error('Error in orchestrator:', error);
      this.state.currentStep = 'error';
      this.state.error = error instanceof Error ? error.message : 'Unknown error occurred';
      return this.state;
    }
  }

  /**
   * Get current state
   */
  getState(): OrchestratorState {
    return {...this.state};
  }

  /**
   * Reset orchestrator state
   */
  reset(): void {
    this.state = {
      currentStep: 'validation',
    };
  }

  /**
   * Handle patient confirmation from UI
   */
  async confirmPatient(patient: Patient | null): Promise<void> {
    if (!this.state.patientExtraction) {
      throw new Error('No patient extraction available');
    }

    const databaseResult = await this.databaseAgent.findOrCreatePatient(
      this.state.patientExtraction,
      patient || undefined
    );
    this.state.databaseResult = databaseResult;
    this.state.pendingPatientMatches = undefined;
  }
}


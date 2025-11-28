import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import {ChatInterface} from './components/ChatInterface';
import {PatientConfirmationModal} from './components/PatientConfirmationModal';
import {AgentOrchestrator} from './agents/AgentOrchestrator';
import {initializeDatabase} from './database/db';
import {useAppStore} from './store/appStore';
import {DiagnosisResult} from './models/diagnosis';

const App: React.FC = () => {
  const [orchestrator, setOrchestrator] = useState<AgentOrchestrator | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastDiagnosis, setLastDiagnosis] = useState<DiagnosisResult | null>(null);
  
  const {
    orchestratorState,
    pendingPatientMatches,
    setOrchestratorState,
    setPendingPatientMatches,
    reset,
  } = useAppStore();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize database
      await initializeDatabase();

      // Initialize orchestrator
      const agentOrchestrator = new AgentOrchestrator();
      
      // Set up patient confirmation callback
      agentOrchestrator.setPatientConfirmationCallback(async (matches) => {
        setPendingPatientMatches(matches);
        // Return null for now - UI will handle confirmation
        return null;
      });

      // Initialize agents with model paths
      // TODO: Replace with actual model paths when models are downloaded
      const validationModelPath = 'assets/models/qwen3-0.6b-q8.cactus';
      const databaseModelPath = 'assets/models/qwen3-0.6b-q8.cactus';
      const diagnosisModelPath = 'assets/models/qwen3-4b-q4.cactus';

      try {
        await agentOrchestrator.initialize(
          validationModelPath,
          databaseModelPath,
          diagnosisModelPath
        );
      } catch (modelError) {
        console.warn('Model initialization failed (using mock mode):', modelError);
        // Continue with mock mode if models aren't available
      }

      setOrchestrator(agentOrchestrator);
      setIsInitialized(true);
    } catch (err) {
      console.error('Error initializing app:', err);
      setError('Failed to initialize application');
      Alert.alert('Initialization Error', 'Failed to initialize the application. Please restart.');
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!orchestrator || !isInitialized) {
      setError('Application not initialized');
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      const state = await orchestrator.processInput(message);
      setOrchestratorState(state);

      // Handle different states
      if (state.currentStep === 'error') {
        setError(state.error || 'An error occurred');
      } else if (state.currentStep === 'complete' && state.diagnosisResult) {
        // Diagnosis complete
        setLastDiagnosis(state.diagnosisResult);
      }
    } catch (err) {
      console.error('Error processing message:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePatientConfirm = async (patient: any) => {
    if (!orchestrator) return;

    try {
      await orchestrator.confirmPatient(patient);
      setPendingPatientMatches(null);
      
      // Continue processing with confirmed patient
      const state = orchestrator.getState();
      if (state.patientExtraction) {
        // Re-run diagnosis step
        const newState = await orchestrator.processInput(
          state.patientExtraction.symptoms || ''
        );
        setOrchestratorState(newState);
      }
    } catch (err) {
      console.error('Error confirming patient:', err);
      setError('Failed to confirm patient');
    }
  };

  const handlePatientReject = async () => {
    if (!orchestrator) return;

    try {
      await orchestrator.confirmPatient(null);
      setPendingPatientMatches(null);
      
      // Continue processing with new patient
      const state = orchestrator.getState();
      if (state.patientExtraction) {
        const newState = await orchestrator.processInput(
          state.patientExtraction.symptoms || ''
        );
        setOrchestratorState(newState);
      }
    } catch (err) {
      console.error('Error rejecting patient match:', err);
      setError('Failed to process patient rejection');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ChatInterface
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        error={error}
        lastDiagnosis={lastDiagnosis}
        onDiagnosisDisplayed={() => setLastDiagnosis(null)}
      />
      <PatientConfirmationModal
        visible={pendingPatientMatches !== null && pendingPatientMatches.length > 0}
        matches={pendingPatientMatches || []}
        onConfirm={handlePatientConfirm}
        onReject={handlePatientReject}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default App;


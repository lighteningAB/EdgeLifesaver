import {create} from 'zustand';
import {OrchestratorState} from '../agents/AgentOrchestrator';
import {Patient} from '../models/patient';

interface AppState {
  orchestratorState: OrchestratorState | null;
  pendingPatientMatches: Array<{patient: Patient; similarity: number}> | null;
  setOrchestratorState: (state: OrchestratorState) => void;
  setPendingPatientMatches: (matches: Array<{patient: Patient; similarity: number}> | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  orchestratorState: null,
  pendingPatientMatches: null,
  setOrchestratorState: (state) => set({orchestratorState: state}),
  setPendingPatientMatches: (matches) => set({pendingPatientMatches: matches}),
  reset: () => set({
    orchestratorState: null,
    pendingPatientMatches: null,
  }),
}));


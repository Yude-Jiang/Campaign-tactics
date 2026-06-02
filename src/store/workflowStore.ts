import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UILang } from '../i18n/translations';

export type Ecosystem = 'global' | 'cn' | 'jp' | 'kr';

// ─── Diagnosis History ────────────────────────────────────────────────────────
export interface DiagnosisSnapshot {
  id: string;                              // unique: timestamp string
  archivedAt: string;                      // ISO datetime
  keywords: string[];                      // seed keywords used
  ecosystem: Ecosystem;
  customRegion: string;
  diagnosisResult: import('../types').AnalysisResult;
  bundleOutputs: Record<string, string>;   // generated articles at time of archive
}
// ─────────────────────────────────────────────────────────────────────────────

export interface WorkflowState {
  // Global Setup
  targetEcosystem: Ecosystem;
  setTargetEcosystem: (ecosystem: Ecosystem) => void;

  // UI Language
  uiLang: UILang;
  setUiLang: (lang: UILang) => void;
  
  // Navigation State
  currentStep: 1 | 2 | 3;
  setStep: (step: 1 | 2 | 3) => void;

  // Step 1: Diagnosis Data
  diagnosisResult: import('../types').AnalysisResult | null;
  setDiagnosisResult: (result: import('../types').AnalysisResult | null) => void;
  seedKeywords: string[];
  setSeedKeywords: (keywords: string[]) => void;
  selectedMonitoringQuestions: import('../types').MonitoringQuestion[];
  setSelectedMonitoringQuestions: (questions: import('../types').MonitoringQuestion[]) => void;
  diagnosisConfirmed: boolean;
  setDiagnosisConfirmed: (confirmed: boolean) => void;
  isRefiningStrategy: boolean;
  setIsRefiningStrategy: (refining: boolean) => void;
  refinementStatus: 'idle' | 'pending' | 'success' | 'failed' | 'skipped';
  setRefinementStatus: (status: 'idle' | 'pending' | 'success' | 'failed' | 'skipped') => void;
  updateDiagnosisResultStrategy: (strategy: import('../types').MarketStrategy) => void;
  updateDiagnosisResultVerification: (verification: import('../types').ModelVerificationResult) => void;
  updateDiagnosisResultMultiModel: (result: import('../services/multiModelService').MultiModelVerificationResult) => void;
  updateAnchorVerifications: (verifications: import('../types').AnchorVerificationResult[]) => void;

  // Step 2: Strategy Data
  selectedPlaybooks: import('../types').StrategicPlaybookItem[]; 
  setSelectedPlaybooks: (playbooks: import('../types').StrategicPlaybookItem[]) => void;
  strategyConfirmed: boolean;
  setStrategyConfirmed: (confirmed: boolean) => void;

  // Step 3: Production Data
  uploadedAssets: File[]; // RAG payload (runtime only, not persisted)
  setUploadedAssets: (files: File[]) => void;
  persistedSources: import('../types').PersistedRagSource[]; // Serialisable RAG sources (persisted)
  setPersistedSources: (sources: import('../types').PersistedRagSource[]) => void;
  finalContent: string;
  setFinalContent: (content: string) => void;

  // Step 3: Per-bundle generated outputs (persisted so switching intent preserves articles)
  bundleOutputs: Record<string, string>; // key = bundleIdx (stringified), value = generated content
  setBundleOutput: (idx: number, content: string) => void;
  clearBundleOutputs: () => void;
  activeBundleIdx: number;
  setActiveBundleIdx: (idx: number) => void;

  // Chat Assistant State
  chatHistory: { role: 'user' | 'assistant', content: string }[];
  addChatMessage: (msg: { role: 'user' | 'assistant', content: string }) => void;
  clearChatHistory: () => void;

  // Standalone Mode
  standaloneMode: boolean;
  setStandaloneMode: (mode: boolean) => void;

  // Region override (from diagnosis — shared across all modes)
  customRegion: string;
  setCustomRegion: (region: string) => void;

  // Diagnosis History — auto-archived on new diagnosis, max 8 entries
  diagnosisHistory: DiagnosisSnapshot[];
  archiveCurrentDiagnosis: () => void;   // call before overwriting diagnosisResult
  deleteHistoryEntry: (id: string) => void;
}

export const useWorkflowStore = create<WorkflowState>()(
  persist(
    (set) => ({
      targetEcosystem: 'global',
      setTargetEcosystem: (ecosystem) => set({ targetEcosystem: ecosystem }),

      uiLang: 'en' as UILang,
      setUiLang: (lang) => set({ uiLang: lang }),

      currentStep: 1,
      setStep: (step) => set({ currentStep: step }),

      diagnosisResult: null,
      setDiagnosisResult: (result) => set({ diagnosisResult: result }),
      seedKeywords: [],
      setSeedKeywords: (keywords) => set({ seedKeywords: keywords }),
      selectedMonitoringQuestions: [],
      setSelectedMonitoringQuestions: (questions) => set({ selectedMonitoringQuestions: questions }),
      diagnosisConfirmed: false,
      setDiagnosisConfirmed: (confirmed) => set({ diagnosisConfirmed: confirmed }),
      isRefiningStrategy: false,
      setIsRefiningStrategy: (refining) => set({ isRefiningStrategy: refining }),
      refinementStatus: 'idle',
      setRefinementStatus: (status) => set({ refinementStatus: status }),
      updateDiagnosisResultStrategy: (strategy) => set((state) => ({
        diagnosisResult: state.diagnosisResult ? { ...state.diagnosisResult, marketStrategy: strategy } : null
      })),
      updateDiagnosisResultVerification: (verification) => set((state) => ({
        diagnosisResult: state.diagnosisResult ? { ...state.diagnosisResult, modelVerification: verification } : null
      })),
      updateDiagnosisResultMultiModel: (result) => set((state) => ({
        diagnosisResult: state.diagnosisResult ? { ...state.diagnosisResult, multiModelVerification: result } : null
      })),
      updateAnchorVerifications: (verifications) => set((state) => ({
        diagnosisResult: state.diagnosisResult ? { ...state.diagnosisResult, anchorVerifications: verifications } : null
      })),

      selectedPlaybooks: [],
      setSelectedPlaybooks: (playbooks) => set({ selectedPlaybooks: playbooks }),
      strategyConfirmed: false,
      setStrategyConfirmed: (confirmed) => set({ strategyConfirmed: confirmed }),

      uploadedAssets: [],
      setUploadedAssets: (files) => set({ uploadedAssets: files }),
      persistedSources: [],
      setPersistedSources: (sources) => set({ persistedSources: sources }),
      finalContent: '',
      setFinalContent: (content) => set({ finalContent: content }),

      bundleOutputs: {},
      setBundleOutput: (idx, content) => set((state) => ({
        bundleOutputs: { ...state.bundleOutputs, [String(idx)]: content }
      })),
      clearBundleOutputs: () => set({ bundleOutputs: {} }),
      activeBundleIdx: 0,
      setActiveBundleIdx: (idx) => set({ activeBundleIdx: idx }),

      chatHistory: [],
      addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
      clearChatHistory: () => set({ chatHistory: [] }),

      standaloneMode: false,
      setStandaloneMode: (mode) => set({ standaloneMode: mode }),

      customRegion: '',
      setCustomRegion: (region) => set({ customRegion: region }),

      diagnosisHistory: [],
      archiveCurrentDiagnosis: () => set((state) => {
        if (!state.diagnosisResult) return {};  // nothing to archive
        const snapshot: DiagnosisSnapshot = {
          id: Date.now().toString(),
          archivedAt: new Date().toISOString(),
          keywords: state.seedKeywords,
          ecosystem: state.targetEcosystem,
          customRegion: state.customRegion,
          diagnosisResult: state.diagnosisResult,
          bundleOutputs: state.bundleOutputs,
        };
        const updated = [snapshot, ...state.diagnosisHistory].slice(0, 8); // max 8
        return { diagnosisHistory: updated };
      }),
      deleteHistoryEntry: (id) => set((state) => ({
        diagnosisHistory: state.diagnosisHistory.filter(s => s.id !== id),
      })),
    }),
    {
      name: 'geo-hub-storage', // saves to localStorage
      // Skip File objects in persistence to avoid errors
      partialize: (state) => ({ ...state, uploadedAssets: [] }),
    }
  )
);

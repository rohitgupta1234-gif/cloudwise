import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AdvisorRecommendation,
  CostCalculatorInput,
  NavSection,
  SavedReport,
} from '../types';
import { DEFAULT_CALCULATOR_INPUT } from '../utils/costCalculator';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/storage';

export interface SimSummarySnapshot {
  profileName: string;
  total24hCost: number;
  fixed24hCost: number;
  scaleOutCount: number;
  scaleInCount: number;
  peakInstances: number;
  costDifference: number;
  percentageSavings: number | null;
  completedAt: string;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'warning' | 'error' | 'info';
  text: string;
}

interface CloudWiseContextValue {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  advisorRecommendation: AdvisorRecommendation | null;
  setAdvisorRecommendation: (rec: AdvisorRecommendation | null) => void;
  calculatorInput: CostCalculatorInput;
  setCalculatorInput: React.Dispatch<React.SetStateAction<CostCalculatorInput>>;
  hasActiveScenario: boolean;
  setHasActiveScenario: (val: boolean) => void;
  latestSimulation: SimSummarySnapshot | null;
  setLatestSimulation: (sim: SimSummarySnapshot | null) => void;
  savedReports: SavedReport[];
  addReport: (report: Omit<SavedReport, 'id' | 'createdAt'>) => SavedReport;
  renameReport: (id: string, newName: string) => void;
  deleteReport: (id: string) => void;
  loadReportIntoCalculator: (report: SavedReport) => void;
  transferAdvisorToCalculator: (rec: AdvisorRecommendation) => void;
  toast: ToastMessage | null;
  showToast: (type: ToastMessage['type'], text: string) => void;
  clearToast: () => void;
  quizBestScore: number | null;
  recordQuizScore: (score: number) => void;
}

const CloudWiseContext = createContext<CloudWiseContextValue | undefined>(undefined);

function isValidReportArray(data: unknown): data is SavedReport[] {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof (item as SavedReport).id === 'string' &&
      typeof (item as SavedReport).name === 'string' &&
      typeof (item as SavedReport).estimatedMonthlyCost === 'number'
  );
}

export const CloudWiseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = loadFromStorage<'light' | 'dark' | null>(STORAGE_KEYS.theme, null);
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [advisorRecommendation, setAdvisorRecommendationState] =
    useState<AdvisorRecommendation | null>(() =>
      loadFromStorage<AdvisorRecommendation | null>(STORAGE_KEYS.lastAdvisor, null)
    );

  const [calculatorInput, setCalculatorInput] = useState<CostCalculatorInput>(() => {
    const saved = loadFromStorage<Partial<CostCalculatorInput> | null>(
      STORAGE_KEYS.lastCalcInput,
      null
    );
    if (saved && typeof saved === 'object') {
      return { ...DEFAULT_CALCULATOR_INPUT, ...saved };
    }
    return DEFAULT_CALCULATOR_INPUT;
  });

  const [savedReports, setSavedReports] = useState<SavedReport[]>(() => {
    const raw = loadFromStorage<unknown>(STORAGE_KEYS.reports, []);
    return isValidReportArray(raw) ? raw : [];
  });

  const [hasActiveScenario, setHasActiveScenario] = useState<boolean>(() => {
    const hasAdvisor = Boolean(loadFromStorage(STORAGE_KEYS.lastAdvisor, null));
    const hasSaved = loadFromStorage<SavedReport[]>(STORAGE_KEYS.reports, []).length > 0;
    const hasCalc = Boolean(loadFromStorage(STORAGE_KEYS.lastCalcInput, null));
    return hasAdvisor || hasSaved || hasCalc;
  });

  const [latestSimulation, setLatestSimulationState] = useState<SimSummarySnapshot | null>(() =>
    loadFromStorage<SimSummarySnapshot | null>(STORAGE_KEYS.lastSimSummary, null)
  );

  const [quizBestScore, setQuizBestScore] = useState<number | null>(() => {
    const score = loadFromStorage<number | null>(STORAGE_KEYS.quizBestScore, null);
    return typeof score === 'number' && Number.isFinite(score) ? score : null;
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveToStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.reports, savedReports);
  }, [savedReports]);

  useEffect(() => {
    if (hasActiveScenario) {
      saveToStorage(STORAGE_KEYS.lastCalcInput, calculatorInput);
    }
  }, [calculatorInput, hasActiveScenario]);

  const showToast = useCallback((type: ToastMessage['type'], text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setAdvisorRecommendation = useCallback((rec: AdvisorRecommendation | null) => {
    setAdvisorRecommendationState(rec);
    if (rec) {
      setHasActiveScenario(true);
      saveToStorage(STORAGE_KEYS.lastAdvisor, rec);
    }
  }, []);

  const setLatestSimulation = useCallback((sim: SimSummarySnapshot | null) => {
    setLatestSimulationState(sim);
    if (sim) {
      saveToStorage(STORAGE_KEYS.lastSimSummary, sim);
    }
  }, []);

  const addReport = useCallback(
    (data: Omit<SavedReport, 'id' | 'createdAt'>): SavedReport => {
      const report: SavedReport = {
        ...data,
        id: `cw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setSavedReports((prev) => [report, ...prev]);
      setHasActiveScenario(true);
      showToast('success', `Saved report "${report.name}" locally.`);
      return report;
    },
    [showToast]
  );

  const renameReport = useCallback(
    (id: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) {
        showToast('warning', 'Report name cannot be empty.');
        return;
      }
      setSavedReports((prev) => prev.map((r) => (r.id === id ? { ...r, name: trimmed } : r)));
      showToast('success', 'Report renamed.');
    },
    [showToast]
  );

  const deleteReport = useCallback(
    (id: string) => {
      setSavedReports((prev) => prev.filter((r) => r.id !== id));
      showToast('info', 'Saved report deleted.');
    },
    [showToast]
  );

  const loadReportIntoCalculator = useCallback(
    (report: SavedReport) => {
      setCalculatorInput(report.calculatorInput);
      setHasActiveScenario(true);
      setActiveSection('calculator');
      showToast('info', `Loaded "${report.name}" into Cost Calculator.`);
    },
    [showToast]
  );

  const transferAdvisorToCalculator = useCallback(
    (rec: AdvisorRecommendation) => {
      setAdvisorRecommendation(rec);
      setCalculatorInput((prev) => ({
        ...prev,
        scenarioName: `${rec.recommendedServiceModel} on ${rec.recommendedDeploymentModel} Cloud`,
        serviceModel: rec.recommendedServiceModel,
        deploymentModel: rec.recommendedDeploymentModel,
      }));
      setHasActiveScenario(true);
      setActiveSection('calculator');
      showToast(
        'success',
        `Transferred ${rec.recommendedServiceModel} (${rec.recommendedDeploymentModel}) to Cost Calculator.`
      );
    },
    [setAdvisorRecommendation, showToast]
  );

  const recordQuizScore = useCallback((score: number) => {
    setQuizBestScore((prev) => {
      const best = prev === null ? score : Math.max(prev, score);
      saveToStorage(STORAGE_KEYS.quizBestScore, best);
      return best;
    });
  }, []);

  return (
    <CloudWiseContext.Provider
      value={{
        activeSection,
        setActiveSection,
        theme,
        toggleTheme,
        advisorRecommendation,
        setAdvisorRecommendation,
        calculatorInput,
        setCalculatorInput,
        hasActiveScenario,
        setHasActiveScenario,
        latestSimulation,
        setLatestSimulation,
        savedReports,
        addReport,
        renameReport,
        deleteReport,
        loadReportIntoCalculator,
        transferAdvisorToCalculator,
        toast,
        showToast,
        clearToast,
        quizBestScore,
        recordQuizScore,
      }}
    >
      {children}
    </CloudWiseContext.Provider>
  );
};

export function useCloudWise(): CloudWiseContextValue {
  const ctx = useContext(CloudWiseContext);
  if (!ctx) {
    throw new Error('useCloudWise must be used within a CloudWiseProvider');
  }
  return ctx;
}

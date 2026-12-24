/**
 * Safe LocalStorage helpers that gracefully recover from missing or corrupted JSON.
 */
export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or restricted storage errors silently in UI
  }
}

export const STORAGE_KEYS = {
  theme: 'cloudwise_theme',
  reports: 'cloudwise_saved_reports',
  quizBestScore: 'cloudwise_quiz_best_score',
  lastAdvisor: 'cloudwise_last_advisor',
  lastCalcInput: 'cloudwise_last_calc_input',
  lastSimSummary: 'cloudwise_last_sim_summary',
} as const;

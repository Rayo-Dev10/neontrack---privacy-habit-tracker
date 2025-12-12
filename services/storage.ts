import { AppState } from '../types';

const STORAGE_KEY = 'neontrack_data_v2';

const defaultState: AppState = {
  waterLogs: [],
  urineLogs: [],
  stoolLogs: [],
  masturbationLogs: [],
  sleepLogs: [],
  moodWakeLogs: [],
  moodDayLogs: [],
};

export const loadData = (): AppState => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return defaultState;
    return JSON.parse(serialized);
  } catch (e) {
    console.error('Failed to load data', e);
    return defaultState;
  }
};

export const saveData = (data: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save data', e);
  }
};

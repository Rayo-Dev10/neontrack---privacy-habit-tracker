export interface LogEntry {
  id: string;
  timestamp: string; // ISO string
  value: number; // Amount for water, or 1 for occurrence
}

export interface DayValue {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface SleepLog {
  date: string; // YYYY-MM-DD
  hours: number;
  minutes: number;
}

export interface AppState {
  waterLogs: LogEntry[];
  urineLogs: LogEntry[];
  stoolLogs: LogEntry[];
  masturbationLogs: LogEntry[];
  sleepLogs: SleepLog[];
  moodWakeLogs: DayValue[]; // Likert 1-10
  moodDayLogs: DayValue[];  // Likert 1-10
}

export interface ChartDataPoint {
  name: string; // Date label
  fullDate: string;
  water: number;
  urine: number;
  stool: number;
  masturbation: number;
  sleepHours: number | null;
  moodWake: number | null;
  moodDay: number | null;
}

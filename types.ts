export type HabitStatus = 'empty' | 'done' | 'missed';

export interface Habit {
  id: string;
  name: string;
  goal: string;
  order: number;
}

export interface DayData {
  comment: string;
  habitStates: Record<string, HabitStatus>; // key is habitId
}

export interface MonthData {
  id: string; // YYYY-MM
  habits: Habit[];
  days: Record<string, DayData>; // key is day number "1", "2", etc.
  summary: string;
}

export interface AppState {
  [monthKey: string]: MonthData;
}

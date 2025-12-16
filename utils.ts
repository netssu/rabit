import { MonthData } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

export const getMonthName = (year: number, month: number) => {
  // Force Portuguese (Brazil) locale
  const name = new Date(year, month).toLocaleString('pt-BR', { month: 'long' });
  // Capitalize first letter
  return name.charAt(0).toUpperCase() + name.slice(1);
};

export const formatDateKey = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

export const createEmptyMonth = (key: string): MonthData => ({
  id: key,
  habits: [],
  days: {},
  summary: '',
});
import { useState, useEffect, useCallback } from 'react';
import { AppState, MonthData, Habit, HabitStatus } from '../types';
import { createEmptyMonth, generateId } from '../utils';

const STORAGE_KEY = 'bullet-journal-v1';

export const useJournalStore = () => {
  const [data, setData] = useState<AppState>({});
  const [currentDate, setCurrentDate] = useState(new Date());

  // Load from local storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setData(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load data', error);
    }
  }, []);

  // Save to local storage whenever data changes
  useEffect(() => {
    if (Object.keys(data).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data]);

  const getCurrentMonthKey = useCallback(() => {
    const y = currentDate.getFullYear();
    const m = String(currentDate.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, [currentDate]);

  const getCurrentMonthData = useCallback((): MonthData => {
    const key = getCurrentMonthKey();
    if (!data[key]) {
      // If month doesn't exist, try to copy habits from previous month
      const prevDate = new Date(currentDate);
      prevDate.setMonth(prevDate.getMonth() - 1);
      const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
      
      const newMonth = createEmptyMonth(key);
      if (data[prevKey]) {
        // Deep copy habits from previous month
        newMonth.habits = data[prevKey].habits.map(h => ({ ...h }));
      }
      return newMonth;
    }
    return data[key];
  }, [data, currentDate, getCurrentMonthKey]);

  const updateMonthData = (updater: (prev: MonthData) => MonthData) => {
    const key = getCurrentMonthKey();
    const currentMonth = getCurrentMonthData();
    const updatedMonth = updater(currentMonth);
    
    setData(prev => ({
      ...prev,
      [key]: updatedMonth
    }));
  };

  // --- Actions ---

  const addHabit = (name: string, goal: string) => {
    updateMonthData(month => ({
      ...month,
      habits: [...month.habits, { id: generateId(), name, goal, order: month.habits.length }]
    }));
  };

  const removeHabit = (habitId: string) => {
    updateMonthData(month => ({
      ...month,
      habits: month.habits.filter(h => h.id !== habitId)
    }));
  };

  const updateHabit = (habitId: string, name: string, goal: string) => {
    updateMonthData(month => ({
      ...month,
      habits: month.habits.map(h => h.id === habitId ? { ...h, name, goal } : h)
    }));
  };

  const toggleDayStatus = (day: number, habitId: string) => {
    updateMonthData(month => {
      const dayKey = String(day);
      const currentDayData = month.days[dayKey] || { comment: '', habitStates: {} };
      const currentStatus = currentDayData.habitStates[habitId] || 'empty';
      
      let nextStatus: HabitStatus = 'empty';
      if (currentStatus === 'empty') nextStatus = 'done';
      else if (currentStatus === 'done') nextStatus = 'missed';
      else nextStatus = 'empty';

      return {
        ...month,
        days: {
          ...month.days,
          [dayKey]: {
            ...currentDayData,
            habitStates: {
              ...currentDayData.habitStates,
              [habitId]: nextStatus
            }
          }
        }
      };
    });
  };

  const saveDayComment = (day: number, comment: string) => {
    updateMonthData(month => {
      const dayKey = String(day);
      const currentDayData = month.days[dayKey] || { comment: '', habitStates: {} };
      return {
        ...month,
        days: {
          ...month.days,
          [dayKey]: {
            ...currentDayData,
            comment
          }
        }
      };
    });
  };

  const updateSummary = (summary: string) => {
    updateMonthData(month => ({ ...month, summary }));
  };

  const clearMonth = () => {
    if (window.confirm('Are you sure you want to clear all data for this month?')) {
        updateMonthData(month => ({
            ...month,
            days: {},
            summary: ''
        }));
    }
  };

  const importData = (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      // Basic validation
      if (typeof parsed === 'object') {
        setData(parsed);
        alert('Data imported successfully!');
      }
    } catch (e) {
      alert('Invalid JSON data');
    }
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "journal_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  return {
    currentDate,
    currentMonthData: getCurrentMonthData(),
    changeMonth,
    addHabit,
    removeHabit,
    updateHabit,
    toggleDayStatus,
    saveDayComment,
    updateSummary,
    clearMonth,
    exportData,
    importData,
    allData: data
  };
};

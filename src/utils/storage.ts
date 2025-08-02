import type { FormRecord } from '../types';

const STORAGE_KEY = 'form-records';

export const saveRecords = (records: FormRecord[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error('Failed to save records to localStorage:', error);
  }
};

export const loadRecords = (): FormRecord[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load records from localStorage:', error);
    return [];
  }
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};
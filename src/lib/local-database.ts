

'use client';

import type { Expense, Subscription, Goal, Note, UserProfile, RewardState, TaskState, Sale, AuthUser, NoteCategory } from './types';
import { NOTE_CATEGORIES } from './types';

// ====================================================================
// ========================== DUMMY DATA ============================
// ====================================================================

export const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Coffee', 'Health', 'Other'];


// ====================================================================
// =================== LOCAL DATABASE DEFINITION ======================
// ====================================================================

/**
 * Defines the shape of the entire local storage database.
 */
export interface LocalDatabase {
  [key: `expenses_${string}`]: Expense[];
  [key: `subscriptions_${string}`]: Subscription[];
  [key: `notes_${string}`]: Note[];
  [key: `sales_${string}`]: Sale[];
  [key: `savingGoal_${string}`]: Goal;
  [key: `monthlyBudget_${string}`]: number;
  [key: `user-profile_${string}`]: UserProfile;
  [key: `rewardState_${string}`]: RewardState;
  [key: `unlockedFeatures_${string}`]: string[];
  [key: `taskState_${string}`]: TaskState;
  [key: `lastDailyReset_${string}`]: string | null;
  [key: `lastMonthlyReset_${string}`]: string | null;
  [key: `currency_${string}`]: string;
  [key: `conversionRates_${string}`]: Record<string, number>;
  [key: `usePatterns_${string}`]: boolean;
  [key: `colorTheme_${string}`]: 'default' | 'rg-blind' | 'by-blind';
  [key: `theme_${string}`]: 'light' | 'dark';
  
  'users': { [username: string]: AuthUser };
  'currentUser': string | null;
}

/**
 * Provides the default values for the entire local storage database.
 * Specific user data will be initialized on signup.
 */
export const defaultDatabase: Partial<LocalDatabase> = {
  'users': {},
  'currentUser': null,
};

export const defaultUserDatabase = {
  expenses: [],
  subscriptions: [],
  notes: [],
  sales: [],
  savingGoal: {
    yearlyGoal: 0,
    monthlySalary: 0,
    startMonth: new Date().getMonth(),
    monthlyOverrides: {},
  },
  monthlyBudget: 0,
  'user-profile': {
    displayName: '',
    email: '',
    photoURL: '',
    dob: '',
  },
  rewardState: {
    points: 0,
    streak: 0,
    lastLogin: null,
  },
  unlockedFeatures: [],
  taskState: {
    dailyLogin: { isCompleted: false, isClaimed: false, progress: 0 },
    addTenExpenses: { isCompleted: false, isClaimed: false, progress: 0 },
    frequentCategory: { isCompleted: false, isClaimed: false, progress: 0 },
    addThreeSubscriptions: { isCompleted: false, isClaimed: false, progress: 0 },
    addFiveNotes: { isCompleted: false, isClaimed: false, progress: 0 },
    powerUser: { isCompleted: false, isClaimed: false, progress: 0 },
  },
  lastDailyReset: null,
  lastMonthlyReset: null,
  currency: 'INR',
  conversionRates: {
    "USD": 1, "EUR": 0.93, "GBP": 0.79, "INR": 83.45, "JPY": 157.30, 
    "CNY": 7.25, "AUD": 1.52, "CAD": 1.37, "AED": 3.67, "SGD": 1.35
  },
  usePatterns: false,
  colorTheme: 'default',
  theme: 'light',
}

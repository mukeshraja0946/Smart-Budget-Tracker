

import type { User as FirebaseUser } from 'firebase/auth';

// We can re-export the Firebase User type or create our own if we need to add custom fields.
export type User = FirebaseUser;

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: string;
  notes: string;
}

export const NOTE_CATEGORIES = ['To-Do', 'Idea', 'Reminder', 'Shopping List', 'General'] as const;
export type NoteCategory = typeof NOTE_CATEGORIES[number];

export interface Note {
  id: string;
  text: string;
  createdAt: string;
  category: NoteCategory;
  expenseId?: string;
}

export const SUBSCRIPTION_CATEGORIES = ['Entertainment', 'Work', 'Utilities', 'Health & Fitness', 'Education', 'Other'] as const;
export type SubscriptionCategory = typeof SUBSCRIPTION_CATEGORIES[number];

export interface Subscription {
  id:string;
  name: string;
  startDate?: string; // ISO string
  expiryDate: string; // ISO string
  cost?: number;
  alertDays: number;
  category: SubscriptionCategory;
  billingCycle: 'monthly' | 'yearly';
}

export interface Goal {
    yearlyGoal: number;
    monthlySalary: number;
    startMonth: number; // 0 for January, 11 for December
    monthlyOverrides: { [monthIndex: number]: number };
}

export interface RewardState {
    points: number;
    streak: number;
    lastLogin: string | null;
}

export interface UserProfile {
    displayName: string;
    email: string;
    photoURL?: string;
    dob?: string; // Date of Birth as ISO string
    phoneNumber?: string;
    country?: string;
    createdAt?: string; // ISO string for when the user was created
}


export interface UnlockableFeature {
    id: 'advancedCharts' | 'customCategories' | 'exportReports' | 'smartAlerts' | 'aiInsights';
    name: string;
    description: string;
    pointsRequired: number;
    icon: React.ComponentType<{ className?: string }>;
}

export type TaskId = 'dailyLogin' | 'addTenExpenses' | 'frequentCategory' | 'addThreeSubscriptions' | 'addFiveNotes' | 'powerUser';

export interface Task {
    id: TaskId;
    name: string;
    description: string;
    points: number;
    isCompleted: boolean;
    isClaimed: boolean;

    progress: number;
    total: number;
}

export interface TaskState {
    [key: string]: Omit<Task, 'id' | 'name' | 'description' | 'points' | 'total'>;
}

export interface Sale {
  id: string;
  date: string; // ISO string
  product: string;
  customerName: string;
  revenue: number;
  cost: number;
  profit: number;
}


export interface AuthUser {
  username: string;
  password: string;
  createdAt: string; // ISO string
}

export interface LoggedInUser {
    username: string;
}



'use client';

import { createContext, useContext, useState, type ReactNode, useEffect } from 'react';
import { useLocalStorage } from './use-local-storage';
import type { Expense } from '@/lib/types';
import { useTaskState } from './use-task-state';
import { useAuth } from './use-auth';

type ExpenseContextType = {
  expenses: Expense[];
  setExpenses: (value: Expense[] | ((val: Expense[]) => Expense[])) => void;
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  editingExpense: Expense | null;
  addOrUpdateExpense: (newExpense: Omit<Expense, 'id'>, id?: string) => void;
  deleteExpense: (id: string) => void;
  handleEdit: (expense: Expense) => void;
};

const ExpenseContext = createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useLocalStorage(`expenses_${user?.username}`);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const { updateTaskProgress } = useTaskState();


  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsDialogOpen(true);
  };

  const addOrUpdateExpense = (newExpense: Omit<Expense, 'id'>, id?: string) => {
    if (id) {
      // Update
      const updatedExpenses = (expenses || []).map(exp => (exp.id === id ? { ...exp, ...newExpense, id } : exp));
      setExpenses(updatedExpenses);
    } else {
      // Add
      const expenseToAdd = { ...newExpense, id: crypto.randomUUID() };
      setExpenses(prev => [expenseToAdd, ...(prev || [])]);

      updateTaskProgress('addTenExpenses', 1);
      updateTaskProgress('powerUser', 1);

      if (newExpense.category === 'Food') {
        updateTaskProgress('frequentCategory', 1);
      }
    }
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => (prev || []).filter(exp => exp.id !== id));
  };
  
  const value = {
    expenses: expenses || [],
    setExpenses,
    isDialogOpen,
    setIsDialogOpen,
    editingExpense,
    addOrUpdateExpense,
    deleteExpense,
    handleEdit,
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export const useExpenses = (): ExpenseContextType => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};

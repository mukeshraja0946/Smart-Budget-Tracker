

'use client';

import { createContext, useContext, type ReactNode, useEffect, useCallback } from 'react';
import type { TaskState, TaskId } from '@/lib/types';
import { useLocalStorage } from './use-local-storage';
import { isSameDay, isSameMonth, startOfDay, startOfMonth } from 'date-fns';
import { defaultUserDatabase } from '@/lib/local-database';
import { useAuth } from './use-auth';

const initialTaskState = defaultUserDatabase.taskState;

type TaskStateContextType = {
  taskState: TaskState;
  setTaskState: (value: TaskState | ((val: TaskState) => TaskState)) => void;
  updateTaskProgress: (taskId: TaskId, amount: number) => void;
  claimTask: (taskId: TaskId) => void;
  resetDailyTasks: () => void;
  resetMonthlyTasks: () => void;
};

const TaskStateContext = createContext<TaskStateContextType | null>(null);

type TaskStateProviderProps = {
  children: ReactNode;
};

export function TaskStateProvider({ children }: TaskStateProviderProps) {
  const { user } = useAuth();
  
  const [taskState, setTaskState] = useLocalStorage(`taskState_${user?.username}`, initialTaskState);
  const [lastDailyReset, setLastDailyReset] = useLocalStorage<string | null>(`lastDailyReset_${user?.username}`, null);
  const [lastMonthlyReset, setLastMonthlyReset] = useLocalStorage<string | null>(`lastMonthlyReset_${user?.username}`, null);

  const resetDailyTasks = useCallback(() => {
    const newDailyState = {
        dailyLogin: { ...initialTaskState.dailyLogin },
        addTenExpenses: { ...initialTaskState.addTenExpenses },
    };
    
    setTaskState(prev => ({
        ...prev,
        ...newDailyState
    }));

    setLastDailyReset(startOfDay(new Date()).toISOString());
  }, [setLastDailyReset, setTaskState]);

  const resetMonthlyTasks = useCallback(() => {
      const newMonthlyState = {
          frequentCategory: { ...initialTaskState.frequentCategory },
          powerUser: { ...initialTaskState.powerUser },
      };
      setTaskState(prev => ({
          ...prev,
          ...newMonthlyState,
      }));
      setLastMonthlyReset(startOfMonth(new Date()).toISOString());
  }, [setLastMonthlyReset, setTaskState]);


  useEffect(() => {
    if (!user) return;
    const today = new Date();
    
    const lastResetDateDaily = lastDailyReset ? new Date(lastDailyReset) : null;
    if (!lastResetDateDaily || !isSameDay(lastResetDateDaily, today)) {
      resetDailyTasks();
    }
    
    const lastResetDateMonthly = lastMonthlyReset ? new Date(lastMonthlyReset) : null;
    if(!lastResetDateMonthly || !isSameMonth(lastResetDateMonthly, today)) {
       resetMonthlyTasks();
    }
  }, [user, lastDailyReset, lastMonthlyReset, resetDailyTasks, resetMonthlyTasks]);

  const updateTaskProgress = (taskId: TaskId, amount: number) => {
    setTaskState(prev => {
        const currentTask = prev?.[taskId] || { progress: 0, isCompleted: false, isClaimed: false };
        
        if (currentTask.isClaimed) {
            const isRecurringDaily = ['dailyLogin', 'addTenExpenses'].includes(taskId);
            const isRecurringMonthly = ['powerUser', 'frequentCategory'].includes(taskId);

            if (!isRecurringDaily && !isRecurringMonthly) {
                 return prev;
            }
        }
        if (currentTask.isCompleted && !currentTask.isClaimed) return prev;

        const newProgress = currentTask.progress + amount;
        
        const TASK_TOTALS: Record<TaskId, number> = {
            dailyLogin: 1,
            addTenExpenses: 10,
            frequentCategory: 5,
            addThreeSubscriptions: 3,
            addFiveNotes: 5,
            powerUser: 15,
        };
        
        const isCompleted = newProgress >= TASK_TOTALS[taskId];

        const newState = {
            ...prev,
            [taskId]: {
              ...currentTask,
              progress: newProgress,
              isCompleted: isCompleted,
            }
        };
        return newState;
    });
  };

  const claimTask = (taskId: TaskId) => {
     setTaskState(prev => {
        const newState = {...prev};
        if (newState[taskId]) {
            newState[taskId] = { ...newState[taskId], isClaimed: true };
        }
        return newState;
     });
  };

  const value = { taskState, setTaskState, updateTaskProgress, claimTask, resetDailyTasks, resetMonthlyTasks };

  return <TaskStateContext.Provider value={value}>{children}</TaskStateContext.Provider>;
}

export const useTaskState = (): TaskStateContextType => {
  const context = useContext(TaskStateContext);
  if (!context) {
    throw new Error('useTaskState must be used within a TaskStateProvider');
  }
  return context;
};


'use client';

import { useMemo, useState, useEffect } from 'react';
import type { Expense, Subscription, Goal } from '@/lib/types';
import WelcomeHeader from '@/components/dashboard/welcome-header';
import BudgetOverview from '@/components/dashboard/budget-overview';
import CategoryPieChart from '@/components/dashboard/category-pie-chart';
import DailyBarChart from '@/components/dashboard/daily-bar-chart';
import RecentExpenses from '@/components/dashboard/recent-expenses';
import { useCurrency } from '@/hooks/use-currency';
import SubscriptionReminders from '@/components/dashboard/subscription-reminders';
import { useExpenses } from '@/hooks/use-expenses';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useLocalStorage } from '@/hooks/use-local-storage';
import GoalProgressSnapshot from '@/components/dashboard/goal-progress-snapshot';
import { useIsClient } from '@/hooks/use-is-client';


export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isClient = useIsClient();

  const { expenses } = useExpenses();
  const [subscriptions] = useLocalStorage<Subscription[]>(`subscriptions_${user?.username}`, []);
  const [goal] = useLocalStorage<Goal>(`savingGoal_${user?.username}`, { yearlyGoal: 0, monthlySalary: 0, startMonth: new Date().getMonth(), monthlyOverrides: {} });
  const [budget, setBudget] = useLocalStorage(`monthlyBudget_${user?.username}`, 0);
  const { convert, unconvert } = useCurrency();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    }
  }, [user, router]);


  const currentMonthExpenses = useMemo(() => {
    if (!isClient) return [];
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    return (expenses || []).filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
  }, [expenses, isClient]);

  const convertedCurrentMonthExpenses = useMemo(() => {
    return currentMonthExpenses.map(e => ({...e, amount: convert(e.amount)}));
  }, [currentMonthExpenses, convert]);

  const totalSpent = useMemo(() => {
    return convertedCurrentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }, [convertedCurrentMonthExpenses]);
  
  const convertedBudget = useMemo(() => isClient ? convert(budget) : 0, [budget, convert, isClient]);

  const handleSetBudget = (newBudget: number) => {
    setBudget(unconvert(newBudget));
  };

  if (!isClient || !user) {
    return null; // Or a loading skeleton
  }

  return (
    <div className="flex flex-col gap-8">
      <WelcomeHeader />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
         <div className="lg:col-span-2">
            <BudgetOverview totalSpent={totalSpent} budget={convertedBudget} setBudget={handleSetBudget} />
         </div>
         <GoalProgressSnapshot goal={goal} />
      </div>
       <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <SubscriptionReminders subscriptions={subscriptions || []} />
        <CategoryPieChart expenses={convertedCurrentMonthExpenses} />
       </div>
      <DailyBarChart allExpenses={expenses} budget={budget} />
      <RecentExpenses />
    </div>
  );
}

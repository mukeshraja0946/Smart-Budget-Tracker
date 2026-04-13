
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useCurrency } from '@/hooks/use-currency';
import type { Goal } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, Target, TrendingUp, TrendingDown, Edit, PartyPopper } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import EditGoalDialog from '@/components/goals/edit-goal-dialog';
import EditMonthlySavingDialog from '@/components/goals/edit-monthly-saving-dialog';
import FinancialAdvisorChatbot from '@/components/goals/financial-advisor-chatbot';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import GoalTimeline from '@/components/goals/goal-timeline';
import { useIsClient } from '@/hooks/use-is-client';


const getMonthName = (monthIndex: number) => new Date(2000, monthIndex).toLocaleString('default', { month: 'long' });

export default function GoalsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const isClient = useIsClient();
    
    const [goal, setGoal] = useLocalStorage<Goal>(`savingGoal_${user?.username}`, { yearlyGoal: 0, monthlySalary: 0, startMonth: new Date().getMonth(), monthlyOverrides: {} });
    const { formatCurrency, convert } = useCurrency();
    const { toast } = useToast();
    
    const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
    const [isMonthlySavingDialogOpen, setIsMonthlySavingDialogOpen] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

     useEffect(() => {
        if (!user) {
            router.replace('/login');
        }
    }, [user, router]);


    const handleGoalSave = (newGoal: Omit<Goal, 'monthlyOverrides'>) => {
        // When a new goal is set, reset the monthly overrides for a fresh start.
        setGoal({ ...newGoal, monthlyOverrides: {} });
        toast({
            title: 'New Goal Set!',
            description: 'Your financial goals have been updated and your progress has been reset.',
        });
        setIsGoalDialogOpen(false);
    };
    
    const handleMonthlySave = (monthIndex: number, amount: number) => {
        setGoal(prev => ({
            ...prev,
            monthlyOverrides: {
                ...(prev.monthlyOverrides || {}),
                [monthIndex]: amount,
            }
        }));
        toast({
            title: 'Monthly Savings Updated',
            description: `You've set your savings for ${getMonthName(monthIndex)}.`,
        });
        setIsMonthlySavingDialogOpen(false);
    }
    
    const handleRevert = (monthIndex: number) => {
        setGoal(prev => {
            const newOverrides = { ...(prev.monthlyOverrides || {}) };
            delete newOverrides[monthIndex];
            return { ...prev, monthlyOverrides: newOverrides };
        });
        toast({
            title: 'Month Reverted',
            description: `${getMonthName(monthIndex)} has been reset to pending.`,
            variant: 'destructive',
        });
        setIsMonthlySavingDialogOpen(false);
    };

    const yearlyGoalInBase = goal?.yearlyGoal ?? 0;
    const monthlySalaryInBase = goal?.monthlySalary ?? 0;
    
    const totalSavedSoFar = useMemo(() => {
        if (!isClient || !goal?.monthlyOverrides) return 0;
        return Object.values(goal.monthlyOverrides).reduce((acc, saved) => acc + saved, 0);
    }, [goal?.monthlyOverrides, isClient]);

    const { fiscalYearMonths, monthsElapsed, monthsRemaining } = useMemo(() => {
        if (!isClient || !goal) return { fiscalYearMonths: [], monthsElapsed: 0, monthsRemaining: 12 };

        const currentMonth = new Date().getMonth();
        const months = Array.from({ length: 12 }, (_, i) => (goal.startMonth + i) % 12);
        
        let elapsed = 0;
        if (currentMonth >= goal.startMonth) {
            elapsed = currentMonth - goal.startMonth + 1;
        } else {
            elapsed = (12 - goal.startMonth) + currentMonth + 1;
        }

        return { 
            fiscalYearMonths: months, 
            monthsElapsed: elapsed,
            monthsRemaining: 12 - elapsed,
        };
    }, [goal, isClient]);


    const { overallStatus, message, remainingGoal, newMonthlyTarget } = useMemo(() => {
        if (!isClient || !goal) return { overallStatus: 'onTrack', message: '', remainingGoal: 0, newMonthlyTarget: 0 };
        if (yearlyGoalInBase === 0) {
             return {
                overallStatus: 'onTrack',
                message: 'Set a yearly savings goal to get started.',
                remainingGoal: 0,
                newMonthlyTarget: 0,
            };
        }
        const remGoal = yearlyGoalInBase - totalSavedSoFar;
        
        if (remGoal <= 0) {
            return {
                overallStatus: 'achieved',
                message: "Congratulations! You've successfully reached your savings goal for the year!",
                remainingGoal: 0,
                newMonthlyTarget: 0,
            };
        }

        const newTarget = monthsRemaining > 0 ? remGoal / monthsRemaining : remGoal;
        
        const expectedSavings = monthsElapsed * (yearlyGoalInBase / 12);
        const onTrack = totalSavedSoFar >= expectedSavings;

        if(onTrack) {
            return {
                overallStatus: 'onTrack',
                message: "Great job! You're on track to achieve your savings goal.",
                remainingGoal: remGoal,
                newMonthlyTarget: newTarget,
            };
        }

        return {
            overallStatus: 'behind',
            message: `You've under-saved by ${formatCurrency(convert(expectedSavings - totalSavedSoFar))}. To catch up, you now need to save ${formatCurrency(convert(newTarget))} per month.`,
            remainingGoal: remGoal,
            newMonthlyTarget: newTarget,
        };
    }, [yearlyGoalInBase, totalSavedSoFar, monthsElapsed, monthsRemaining, formatCurrency, convert, isClient, goal]);

    const yearlyProgress = useMemo(() => yearlyGoalInBase > 0 ? (totalSavedSoFar / yearlyGoalInBase) * 100 : 0, [totalSavedSoFar, yearlyGoalInBase]);
    const originalMonthlyTarget = yearlyGoalInBase > 0 ? yearlyGoalInBase / 12 : 0;

    if (!isClient || !user) {
        return null; // Or a loading skeleton
    }

    const getAlertIcon = () => {
        switch(overallStatus) {
            case 'achieved': return <PartyPopper className="h-4 w-4" />;
            case 'onTrack': return <TrendingUp className="h-4 w-4" />;
            case 'behind': return <TrendingDown className="h-4 w-4" />;
            default: return <Info className="h-4 w-4" />;
        }
    };
    
    const getAlertTitle = () => {
         switch(overallStatus) {
            case 'achieved': return 'Goal Achieved!';
            case 'onTrack': return 'On Track!';
            case 'behind': return 'Action Required';
            default: return 'Status';
        }
    };
    
    const getAlertVariant = (): 'default' | 'destructive' => {
        return overallStatus === 'behind' ? 'destructive' : 'default';
    }
    
    const getAlertBgClass = () => {
         if (overallStatus === 'achieved') return 'bg-yellow-100 dark:bg-yellow-900/30';
         if (overallStatus === 'onTrack') return 'bg-green-100 dark:bg-green-900/30';
         return '';
    }

    return (
        <>
            <div className="flex flex-col gap-8">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">Goal-Based Saving</h1>
                    <p className="text-muted-foreground">Set and track your yearly savings goal to achieve your dreams.</p>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle>Your Financial Goal</CardTitle>
                                <CardDescription>Define your salary and savings target for the year.</CardDescription>
                            </div>
                            <Button variant="outline" size="icon" onClick={() => setIsGoalDialogOpen(true)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                                <p className="font-medium text-muted-foreground">Monthly Salary</p>
                                <p className="text-xl md:text-2xl font-bold">{formatCurrency(convert(monthlySalaryInBase))}</p>
                            </div>
                            <div>
                                <p className="font-medium text-muted-foreground">Yearly Savings Goal</p>
                                <p className="text-xl md:text-2xl font-bold">{formatCurrency(convert(yearlyGoalInBase))}</p>
                            </div>
                            <div>
                                <p className="font-medium text-muted-foreground">Fiscal Year Start</p>
                                <p className="text-xl md:text-2xl font-bold">{goal ? getMonthName(goal.startMonth) : ''}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Yearly Progress</CardTitle>
                        <CardDescription>You have saved {formatCurrency(convert(totalSavedSoFar))} so far.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap justify-between items-baseline gap-2">
                            <p className="font-bold text-lg">{isFinite(yearlyProgress) ? yearlyProgress.toFixed(2) : '0.00'}%</p>
                            <div className="text-sm text-muted-foreground text-right space-x-4">
                                <span>Saved: {formatCurrency(convert(totalSavedSoFar))}</span>
                                <span>Target: {formatCurrency(convert(yearlyGoalInBase))}</span>
                            </div>
                        </div>
                        <Progress value={isFinite(yearlyProgress) ? Math.min(yearlyProgress, 100) : 0} className="h-2" />
                        <Alert variant={getAlertVariant()} className={getAlertBgClass()}>
                            {getAlertIcon()}
                            <AlertTitle>{getAlertTitle()}</AlertTitle>
                            <AlertDescription>{message}</AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
                
                 <GoalTimeline
                    fiscalYearMonths={fiscalYearMonths}
                    monthlyOverrides={goal?.monthlyOverrides || {}}
                    originalMonthlyTarget={originalMonthlyTarget}
                    newMonthlyTarget={newMonthlyTarget}
                    onMonthClick={(monthIndex) => {
                        setSelectedMonth(monthIndex);
                        setIsMonthlySavingDialogOpen(true);
                    }}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Financial Assistant</CardTitle>
                            <CardDescription>Get AI-powered tips and recommendations.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <FinancialAdvisorChatbot 
                                monthlySalary={monthlySalaryInBase}
                                yearlyGoal={yearlyGoalInBase}
                                totalSaved={totalSavedSoFar}
                                remainingGoal={remainingGoal}
                                newMonthlyTarget={newMonthlyTarget}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                            <CardDescription>Key figures for your savings goal.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <Alert>
                                <Target className="h-4 w-4" />
                                <AlertTitle>Remaining Goal</AlertTitle>
                                <AlertDescription>You have <strong>{formatCurrency(convert(remainingGoal > 0 ? remainingGoal : 0))}</strong> left to save over {monthsRemaining} months.</AlertDescription>
                            </Alert>
                             <Alert>
                                <Info className="h-4 w-4" />
                                <AlertTitle>Original Monthly Target</AlertTitle>
                                <AlertDescription>
                                     Your original plan was to save <strong>{formatCurrency(convert(originalMonthlyTarget))}</strong> each month.
                                </AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                </div>
            </div>
            <EditGoalDialog 
                open={isGoalDialogOpen}
                onOpenChange={setIsGoalDialogOpen}
                goal={goal}
                onSave={handleGoalSave}
            />
             {selectedMonth !== null && (
                <EditMonthlySavingDialog
                    open={isMonthlySavingDialogOpen}
                    onOpenChange={setIsMonthlySavingDialogOpen}
                    monthName={getMonthName(selectedMonth)}
                    onSave={(amount) => handleMonthlySave(selectedMonth, amount)}
                    onRevert={() => handleRevert(selectedMonth)}
                    currentSaving={(goal?.monthlyOverrides || {})[selectedMonth]}
                />
             )}
        </>
    );
}

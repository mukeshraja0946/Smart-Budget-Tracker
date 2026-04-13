
'use client';

import { useMemo } from 'react';
import type { Goal } from '@/lib/types';
import { useCurrency } from '@/hooks/use-currency';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Target, PartyPopper } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';

type GoalProgressSnapshotProps = {
    goal: Goal | null;
}

export default function GoalProgressSnapshot({ goal }: GoalProgressSnapshotProps) {
    const { formatCurrency, convert } = useCurrency();
    
    const yearlyGoalInBase = goal?.yearlyGoal ?? 0;
    
    const totalSavedSoFar = useMemo(() => {
        if (!goal?.monthlyOverrides) return 0;
        return Object.values(goal.monthlyOverrides).reduce((acc, saved) => acc + saved, 0);
    }, [goal?.monthlyOverrides]);

    const yearlyProgress = useMemo(() => yearlyGoalInBase > 0 ? (totalSavedSoFar / yearlyGoalInBase) * 100 : 0, [totalSavedSoFar, yearlyGoalInBase]);

    const isGoalSet = yearlyGoalInBase > 0;
    const isAchieved = isGoalSet && totalSavedSoFar >= yearlyGoalInBase;

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Goal Progress
                </CardTitle>
                <CardDescription>
                    {isGoalSet 
                        ? `A snapshot of your yearly savings goal.`
                        : `You haven't set a savings goal yet.`
                    }
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col flex-grow justify-center">
                {isGoalSet ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap justify-between items-baseline gap-2">
                            <p className="font-bold text-lg">{isFinite(yearlyProgress) ? yearlyProgress.toFixed(1) : '0.0'}%</p>
                            {isAchieved && <PartyPopper className="w-6 h-6 text-yellow-500" />}
                        </div>
                        <Progress value={isFinite(yearlyProgress) ? Math.min(yearlyProgress, 100) : 0} className="h-2" />
                        <div className="text-sm text-muted-foreground text-right">
                            <span>{formatCurrency(convert(totalSavedSoFar))}</span>
                            <span className="mx-1">/</span>
                            <span>{formatCurrency(convert(yearlyGoalInBase))}</span>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-muted-foreground space-y-4">
                        <p>Set a goal to start tracking your progress toward your financial dreams.</p>
                        <Button asChild>
                            <Link href="/goals">Set a Goal</Link>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

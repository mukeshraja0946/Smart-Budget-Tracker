
'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, CalendarCheck2 } from 'lucide-react';
import { useCurrency } from '@/hooks/use-currency';
import { addMonths, format } from 'date-fns';

type GoalTimelineProps = {
    fiscalYearMonths: number[];
    monthlyOverrides: { [monthIndex: number]: number };
    originalMonthlyTarget: number;
    newMonthlyTarget: number;
    onMonthClick: (monthIndex: number) => void;
};

const getMonthName = (monthIndex: number) => new Date(2000, monthIndex).toLocaleString('default', { month: 'long' });

export default function GoalTimeline({
    fiscalYearMonths,
    monthlyOverrides,
    originalMonthlyTarget,
    newMonthlyTarget,
    onMonthClick
}: GoalTimelineProps) {
    const { formatCurrency, convert } = useCurrency();

    const timelineData = useMemo(() => {
        let cumulativeSaved = 0;
        let cumulativeTarget = 0;
        return fiscalYearMonths.map(monthIndex => {
            const savedAmount = monthlyOverrides[monthIndex];
            const hasEntry = savedAmount !== undefined;
            const target = hasEntry ? originalMonthlyTarget : newMonthlyTarget;

            cumulativeTarget += originalMonthlyTarget;
            if (hasEntry) {
                cumulativeSaved += savedAmount;
            }

            return {
                monthIndex,
                monthName: getMonthName(monthIndex),
                savedAmount,
                hasEntry,
                isTargetMet: hasEntry && originalMonthlyTarget > 0 && savedAmount >= originalMonthlyTarget,
                isTargetMissed: hasEntry && originalMonthlyTarget > 0 && savedAmount < originalMonthlyTarget,
                target,
                cumulativeSaved,
                cumulativeTarget,
            };
        });
    }, [fiscalYearMonths, monthlyOverrides, originalMonthlyTarget, newMonthlyTarget]);

    const projectedCompletion = useMemo(() => {
        if (originalMonthlyTarget <= 0) return null;
        
        const lastRecordedMonthIndex = timelineData.slice().reverse().find(m => m.hasEntry)?.monthIndex;
        if (lastRecordedMonthIndex === undefined) {
             const monthsNeeded = newMonthlyTarget > 0 ? (originalMonthlyTarget * 12) / newMonthlyTarget : Infinity;
             return { date: addMonths(new Date(new Date().getFullYear(), fiscalYearMonths[0]), Math.ceil(monthsNeeded) -1), isEstimate: true };
        }

        const lastRecordedData = timelineData.find(d => d.monthIndex === lastRecordedMonthIndex)!;
        const remainingGoal = (originalMonthlyTarget * 12) - lastRecordedData.cumulativeSaved;

        if (remainingGoal <= 0) {
             return { date: new Date(new Date().getFullYear(), lastRecordedMonthIndex), isEstimate: false };
        }

        const monthsNeeded = newMonthlyTarget > 0 ? remainingGoal / newMonthlyTarget : Infinity;
        const lastDate = new Date(new Date().getFullYear(), lastRecordedMonthIndex);

        return { date: addMonths(lastDate, Math.ceil(monthsNeeded)), isEstimate: true };

    }, [timelineData, originalMonthlyTarget, newMonthlyTarget, fiscalYearMonths]);

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>Goal Timeline</CardTitle>
                        <CardDescription>Track your monthly progress and see your projected goal completion.</CardDescription>
                    </div>
                    {projectedCompletion && (
                        <div className="flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 px-3 py-2 rounded-md">
                            <CalendarCheck2 className="w-4 h-4" />
                            <span>{projectedCompletion.isEstimate ? 'Est. Completion:' : 'Completed:'} {format(projectedCompletion.date, 'MMM yyyy')}</span>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="relative space-y-6">
                    {/* Timeline line */}
                    <div className="absolute left-5 top-2 bottom-2 w-0.5 bg-border -translate-x-1/2" />

                    {timelineData.map((month) => {
                         const Icon = month.hasEntry 
                            ? (month.isTargetMet ? CheckCircle : XCircle)
                            : Clock;
                        
                        const iconColor = month.hasEntry
                            ? (month.isTargetMet ? 'text-green-600' : 'text-destructive')
                            : 'text-muted-foreground';

                        return (
                            <div 
                                key={month.monthIndex} 
                                className="flex items-start gap-4 pl-10 relative cursor-pointer"
                                onClick={() => onMonthClick(month.monthIndex)}
                            >
                                <div className="absolute left-5 top-1 -translate-x-1/2 bg-background p-1 rounded-full">
                                    <Icon className={`w-6 h-6 ${iconColor}`} />
                                </div>
                                <div className="flex-grow pb-6">
                                    <p className="font-medium">{month.monthName}</p>
                                    <div className="text-sm text-muted-foreground">
                                        {month.hasEntry ? (
                                            <>
                                                Saved: <span className="font-bold">{formatCurrency(convert(month.savedAmount!))}</span>
                                                <span className="mx-2">/</span>
                                                Target: {formatCurrency(convert(month.target))}
                                            </>
                                        ) : (
                                            <>
                                                Pending - Target: {formatCurrency(convert(month.target))}
                                            </>
                                        )}
                                    </div>
                                    {month.hasEntry && month.isTargetMissed && (
                                        <p className="text-xs text-destructive mt-1">
                                            Missed by {formatCurrency(convert(month.target - month.savedAmount!))}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

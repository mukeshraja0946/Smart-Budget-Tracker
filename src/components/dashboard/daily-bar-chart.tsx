
'use client';

import { useMemo, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, Legend, CartesianGrid, ReferenceLine } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Expense } from '@/lib/types';
import { format, parseISO, getDaysInMonth, startOfMonth, endOfMonth, getMonth, getYear } from 'date-fns';
import { useCurrency } from '@/hooks/use-currency';
import { EXPENSE_CATEGORIES } from '@/lib/dummy-data';
import { useAccessibility } from '@/hooks/use-accessibility';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CATEGORY_STYLES: Record<string, { color: string, patternId: string }> = {
  'Food': { color: 'hsl(var(--chart-1))', patternId: 'pattern-food' },
  'Transport': { color: 'hsl(var(--chart-2))', patternId: 'pattern-transport' },
  'Entertainment': { color: 'hsl(var(--chart-3))', patternId: 'pattern-entertainment' },
  'Shopping': { color: 'hsl(var(--chart-4))', patternId: 'pattern-shopping' },
  'Bills': { color: 'hsl(var(--chart-5))', patternId: 'pattern-bills' },
  'Coffee': { color: 'hsl(var(--chart-1))', patternId: 'pattern-coffee' },
  'Health': { color: 'hsl(var(--chart-2))', patternId: 'pattern-health' },
  'Other': { color: 'hsl(var(--muted-foreground))', patternId: 'pattern-other' },
};

const ChartPatterns = () => (
    <svg width="0" height="0">
        <defs>
            <pattern id="pattern-food" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                <path d="M 0,4 l 8,0" stroke="hsl(var(--chart-1))" strokeWidth="1"/>
            </pattern>
            <pattern id="pattern-transport" patternUnits="userSpaceOnUse" width="8" height="8">
                 <circle cx="2" cy="2" r="1" fill="hsl(var(--chart-2))" />
            </pattern>
            <pattern id="pattern-entertainment" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(135)">
                <path d="M 0,3 l 6,0" stroke="hsl(var(--chart-3))" strokeWidth="1"/>
                 <path d="M 3,0 l 0,6" stroke="hsl(var(--chart-3))" strokeWidth="1"/>
            </pattern>
            <pattern id="pattern-shopping" patternUnits="userSpaceOnUse" width="10" height="10">
                <path d="M 0,10 l 10,-10 M -2.5,2.5 l 5,-5 M 7.5,12.5 l 5,-5" stroke="hsl(var(--chart-4))" strokeWidth="2" />
            </pattern>
            <pattern id="pattern-bills" patternUnits="userSpaceOnUse" width="4" height="4">
                 <path d="M 0,0 l 4,4" stroke="hsl(var(--chart-5))" strokeWidth="1"/>
                 <path d="M 4,0 l -4,4" stroke="hsl(var(--chart-5))" strokeWidth="1"/>
            </pattern>
             <pattern id="pattern-coffee" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
                <path d="M 0,4 l 8,0" stroke="hsl(var(--chart-1))" strokeWidth="2"/>
            </pattern>
             <pattern id="pattern-health" patternUnits="userSpaceOnUse" width="8" height="8">
                 <circle cx="2" cy="2" r="2" fill="hsl(var(--chart-2))" />
            </pattern>
             <pattern id="pattern-other" patternUnits="userSpaceOnUse" width="5" height="5">
                <rect width="2" height="2" fill="hsl(var(--muted-foreground))" />
                <rect x="2.5" y="2.5" width="2" height="2" fill="hsl(var(--muted-foreground))" />
            </pattern>
        </defs>
    </svg>
);


const CustomTooltip = ({ active, payload, label, symbol }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, entry: any) => sum + entry.value, 0);
      return (
        <div className="p-2 text-sm bg-background border rounded-md shadow-lg">
          <p className="font-bold mb-2">{label}</p>
          <div className="space-y-1">
             {payload.filter((p: any) => p.dataKey !== 'cumulative' && p.value > 0).map((p: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill && p.fill.startsWith('url') ? CATEGORY_STYLES[p.dataKey as string]?.color : p.fill || 'transparent' }}></div>
                    <span>{p.name}:</span>
                    <span className="font-medium ml-auto">{symbol}{p.value.toFixed(2)}</span>
                </div>
             ))}
          </div>
          <div className="border-t mt-2 pt-2">
             <p className="flex justify-between font-bold">
                <span>Total:</span>
                <span>{symbol}{total.toFixed(2)}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
};

type DailyBarChartProps = {
  allExpenses: Expense[];
  budget: number;
};

export default function DailyBarChart({ allExpenses, budget }: DailyBarChartProps) {
  const { symbol, convert } = useCurrency();
  const { usePatterns } = useAccessibility();
  
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    allExpenses.forEach(exp => {
      const date = parseISO(exp.date);
      const monthKey = format(date, 'yyyy-MM');
      months.add(monthKey);
    });
    const sortedMonths = Array.from(months).sort().reverse();
    const currentMonthKey = format(new Date(), 'yyyy-MM');
    if (!sortedMonths.includes(currentMonthKey)) {
        sortedMonths.unshift(currentMonthKey);
    }
    return sortedMonths;
  }, [allExpenses]);
  
  const [selectedMonth, setSelectedMonth] = useState<string>(availableMonths[0] || format(new Date(), 'yyyy-MM'));

  const { expenses, dateRange } = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const selectedDate = new Date(year, month - 1);
    
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    
    const filtered = allExpenses.filter(exp => {
        const expDate = parseISO(exp.date);
        return expDate >= start && expDate <= end;
    });
    return {
        expenses: filtered.map(e => ({...e, amount: convert(e.amount)})),
        dateRange: { start, end }
    };
  }, [allExpenses, selectedMonth, convert]);
  
  const convertedBudget = useMemo(() => convert(budget), [budget, convert]);

  const dailyAverageBudget = useMemo(() => {
    if (convertedBudget <= 0) return 0;
    const daysInMonth = getDaysInMonth(dateRange.start);
    return convertedBudget / daysInMonth;
  }, [convertedBudget, dateRange]);

  const { data, cumulativeData } = useMemo(() => {
    const daysInMonth = getDaysInMonth(dateRange.start);
    const monthData = Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const date = new Date(dateRange.start.getFullYear(), dateRange.start.getMonth(), day);
        const dayKey = format(date, 'd');
        return { name: dayKey, ...EXPENSE_CATEGORIES.reduce((acc, cat) => ({...acc, [cat]: 0}), {}) };
    });

    expenses.forEach(expense => {
      const day = format(parseISO(expense.date), 'd');
      const dayData = monthData.find(d => d.name === day);
      if (dayData) {
        dayData[expense.category as keyof typeof dayData] = (dayData[expense.category as keyof typeof dayData] || 0) + expense.amount;
      }
    });
    
    let runningTotal = 0;
    const cumulativeResult = monthData.map(dayData => {
        const dailyTotal = EXPENSE_CATEGORIES.reduce((sum, cat) => sum + (dayData[cat as keyof typeof dayData] || 0), 0);
        runningTotal += dailyTotal;
        return {
            name: dayData.name,
            cumulative: runningTotal,
        };
    });

    return { data: monthData, cumulativeData: cumulativeResult };
  }, [expenses, dateRange]);
  
  const chartData = useMemo(() => {
    return data.map(day => {
        const cumulativePoint = cumulativeData.find(c => c.name === day.name);
        return {
            ...day,
            cumulative: cumulativePoint ? cumulativePoint.cumulative : 0,
        };
    });
  }, [data, cumulativeData]);

  const isCurrentMonthSelected = useMemo(() => {
    const today = new Date();
    return getMonth(dateRange.start) === getMonth(today) && getYear(dateRange.start) === getYear(today);
  }, [dateRange]);

  return (
    <Card>
      <CardHeader className="flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="font-headline">Daily Spending Analysis</CardTitle>
          <CardDescription>Your daily expense breakdown and cumulative spending.</CardDescription>
        </div>
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
                {availableMonths.map(monthKey => (
                    <SelectItem key={monthKey} value={monthKey}>
                        {format(new Date(parseInt(monthKey.split('-')[0]), parseInt(monthKey.split('-')[1]) - 1), 'MMMM yyyy')}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <div className="w-full h-[350px] md:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 40 }} barGap={4}>
                  {usePatterns && <ChartPatterns />}
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-15}
                    textAnchor="end"
                    tick={{ fontSize: 10 }}
                    stroke="hsl(var(--muted-foreground))"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${symbol}${value}`}
                    yAxisId="left"
                  />
                  <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${symbol}${value}`}
                      orientation="right"
                      yAxisId="right"
                  />
                  <Tooltip 
                      content={<CustomTooltip symbol={symbol} />}
                      cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Legend 
                      verticalAlign="bottom" 
                      height={50}
                      wrapperStyle={{ fontSize: 10, flexWrap: 'wrap', paddingTop: '20px' }}
                  />
                  
                  {dailyAverageBudget > 0 && isCurrentMonthSelected && (
                      <ReferenceLine 
                          y={dailyAverageBudget} 
                          yAxisId="left"
                          label={{ value: `Avg Daily Budget`, position: 'insideTopLeft', fill: 'hsl(var(--destructive))', fontSize: 10 }} 
                          stroke="hsl(var(--destructive))" 
                          strokeDasharray="3 3" 
                      />
                  )}

                  <Line 
                      type="monotone" 
                      dataKey="cumulative" 
                      name="Cumulative"
                      stroke="hsl(var(--foreground))" 
                      strokeWidth={2}
                      dot={{ r: 2, fill: 'hsl(var(--foreground))' }}
                      yAxisId="right"
                  />

                  {EXPENSE_CATEGORIES.map(cat => (
                      <Bar 
                          key={cat} 
                          dataKey={cat} 
                          stackId="a" 
                          radius={[2, 2, 0, 0]}
                          yAxisId="left"
                          barSize={10}
                          fill={usePatterns ? `url(#${CATEGORY_STYLES[cat]?.patternId})` : CATEGORY_STYLES[cat]?.color}
                      />
                  ))}
                </BarChart>
              </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No expense data for this month.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

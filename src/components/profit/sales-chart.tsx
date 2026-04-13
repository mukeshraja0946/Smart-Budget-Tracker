
'use client';

import { useMemo } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Sale } from '@/lib/types';
import { format, parseISO, getDaysInMonth } from 'date-fns';
import { useCurrency } from '@/hooks/use-currency';

type SalesChartProps = {
  sales: Sale[];
};

const CustomTooltip = ({ active, payload, label, symbol }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-2 text-sm bg-background border rounded-md shadow-lg">
          <p className="font-bold mb-2">{label}</p>
          <div className="space-y-1">
             {payload.map((p: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill }}></div>
                    <span>{p.name}:</span>
                    <span className="font-medium ml-auto">{symbol}{p.value.toFixed(2)}</span>
                </div>
             ))}
          </div>
        </div>
      );
    }
    return null;
};


export default function SalesChart({ sales }: SalesChartProps) {
    const { symbol } = useCurrency();
    const data = useMemo(() => {
        const daysInMonth = getDaysInMonth(new Date());
        const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            return {
                name: String(day),
                revenue: 0,
                profit: 0,
            };
        });

        sales.forEach(sale => {
            const day = parseISO(sale.date).getDate();
            const index = day - 1;
            if (dailyData[index]) {
                dailyData[index].revenue += sale.revenue;
                dailyData[index].profit += sale.profit;
            }
        });

        return dailyData;
    }, [sales]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Monthly Sales Analysis</CardTitle>
                <CardDescription>Revenue and profit for each day of the current month.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="w-full h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                            <YAxis tickFormatter={(value) => `${symbol}${value}`} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                            <Tooltip content={<CustomTooltip symbol={symbol} />} cursor={{ fill: 'hsl(var(--muted))' }} />
                            <Legend wrapperStyle={{ fontSize: "12px" }} />
                            <Bar dataKey="revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="profit" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}

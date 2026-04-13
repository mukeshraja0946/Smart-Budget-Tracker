
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useCurrency } from '@/hooks/use-currency';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

type ProfitOverviewProps = {
  revenue: number;
  cost: number;
  profit: number;
};

export default function ProfitOverview({ revenue, cost, profit }: ProfitOverviewProps) {
  const { formatCurrency } = useCurrency();
  const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(revenue)}</div>
          <p className="text-xs text-muted-foreground">Total income from sales</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Costs</CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(cost)}</div>
          <p className="text-xs text-muted-foreground">Total cost of goods sold</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(profit)}</div>
          <div className="flex items-center gap-2">
            <Progress value={profitMargin} className="h-2 flex-grow" />
            <span className="text-xs font-medium">{profitMargin.toFixed(1)}%</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

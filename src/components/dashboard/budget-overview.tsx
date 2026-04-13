
'use client';

import { useState } from 'react';
import { AlertTriangle, Info, Edit, Check, Smile, Frown, Annoyed, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useCurrency } from '@/hooks/use-currency.tsx';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';

type BudgetOverviewProps = {
  totalSpent: number;
  budget: number;
  setBudget: (value: number) => void;
};

export default function BudgetOverview({ totalSpent, budget, setBudget }: BudgetOverviewProps) {
  const { formatCurrency, symbol } = useCurrency();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(budget);

  const progress = budget > 0 ? Math.min((totalSpent / budget) * 100, 100) : 0;
  const remaining = budget - totalSpent;

  const handleBudgetSave = () => {
    setBudget(newBudget);
    setIsEditing(false);
    toast({
        title: 'Budget Updated',
        description: `Your monthly budget has been set to ${formatCurrency(newBudget)}.`,
    })
  }

  const getBudgetFeedback = () => {
    if (budget <= 0) return { Icon: Info, tooltip: 'No budget set.', bgClass: '', iconClass: 'text-muted-foreground' };
    if (progress <= 50) return { Icon: Smile, tooltip: 'Great start, spending is under control!', bgClass: 'bg-green-100 dark:bg-green-900/30', iconClass: 'text-green-600' };
    if (progress <= 80) return { Icon: Frown, tooltip: 'Heads up! Watch your spending.', bgClass: 'bg-yellow-100 dark:bg-yellow-900/30', iconClass: 'text-yellow-600' };
    if (progress <= 100) return { Icon: Annoyed, tooltip: 'You are very close to your budget limit.', bgClass: 'bg-orange-100 dark:bg-orange-900/30', iconClass: 'text-orange-600' };
    return { Icon: AlertCircle, tooltip: 'Budget exceeded!', bgClass: 'bg-red-200 dark:bg-red-900/50', iconClass: 'text-red-600' };
  };

  const { Icon, tooltip, bgClass, iconClass } = getBudgetFeedback();

  const getAlert = () => {
    if (budget <= 0) return null;
    if (progress >= 100) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Budget Exceeded</AlertTitle>
          <AlertDescription>
            You've spent {formatCurrency(-remaining)} over your monthly budget.
          </AlertDescription>
        </Alert>
      );
    }
    if (progress >= 80) {
      return (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Nearing Budget Limit</AlertTitle>
          <AlertDescription>
            You've spent {progress.toFixed(0)}% of your budget. Only {formatCurrency(remaining)} left.
          </AlertDescription>
        </Alert>
      );
    }
    return null;
  };

  return (
    <Card className={`transition-colors duration-300 h-full ${bgClass}`}>
      <CardHeader>
        <CardTitle className="font-headline">Monthly Budget</CardTitle>
        <CardDescription>Your spending progress for this month.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap justify-between items-baseline gap-2">
            <div className="flex items-center gap-2">
                 <span className="text-3xl md:text-4xl font-bold">{formatCurrency(totalSpent)}</span>
                 <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger>
                            <motion.div
                                key={tooltip}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            >
                                <Icon className={`h-8 w-8 ${iconClass}`} />
                            </motion.div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{tooltip}</p>
                        </TooltipContent>
                    </Tooltip>
                 </TooltipProvider>
            </div>
            {isEditing ? (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">of</span>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{symbol}</span>
                         <Input 
                            type="number"
                            value={newBudget}
                            onChange={(e) => setNewBudget(Number(e.target.value))}
                            onKeyDown={(e) => e.key === 'Enter' && handleBudgetSave()}
                            className="w-28 md:w-32 pl-6"
                        />
                    </div>
                    <Button size="icon" className="h-8 w-8" onClick={handleBudgetSave}><Check className="h-4 w-4" /></Button>
                </div>
            ) : (
                 <div className="flex items-center gap-2 text-lg">
                    <span className="text-muted-foreground">of {formatCurrency(budget)}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                        setNewBudget(budget);
                        setIsEditing(true)
                    }}>
                        <Edit className="h-3 w-3" />
                    </Button>
                </div>
            )}
        </div>
        <Progress value={progress} className="w-full h-2" />
        <div className="pt-2 min-h-[68px]">
            {getAlert()}
        </div>
      </CardContent>
    </Card>
  );
}

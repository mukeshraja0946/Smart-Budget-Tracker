
'use client';

import { useMemo } from 'react';
import type { Subscription } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { differenceInDays, parseISO } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Repeat, BellOff, AlertTriangle, Info, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { motion } from 'framer-motion';
import { useCurrency } from '@/hooks/use-currency';
import { ScrollArea } from '@/components/ui/scroll-area';

type SubscriptionRemindersProps = {
  subscriptions: Subscription[];
};

const getSubscriptionFeedback = (daysLeft: number) => {
    if (daysLeft < 0) return { icon: BellOff, tooltip: 'Expired!', bgClass: 'bg-red-100 dark:bg-red-900/30', iconClass: 'text-red-600' };
    if (daysLeft === 0) return { icon: Clock, tooltip: 'Expires today!', bgClass: 'border-red-500 border', iconClass: 'text-red-600' };
    if (daysLeft <= 2) return { icon: AlertCircle, tooltip: 'Urgent!', bgClass: 'bg-yellow-100 dark:bg-yellow-900/30', iconClass: 'text-yellow-600' };
    if (daysLeft <= 6) return { icon: AlertTriangle, tooltip: 'Expiring soon', bgClass: 'bg-orange-100 dark:bg-orange-900/30', iconClass: 'text-orange-600' };
    if (daysLeft <= 14) return { icon: Info, tooltip: 'Still good', bgClass: 'bg-blue-100 dark:bg-blue-900/30', iconClass: 'text-blue-600' };
    return { icon: CheckCircle, tooltip: 'Safe', bgClass: 'bg-green-100 dark:bg-green-900/30', iconClass: 'text-green-600' };
};

export default function SubscriptionReminders({ subscriptions }: SubscriptionRemindersProps) {
  const { formatCurrency, convert } = useCurrency();

  const sortedSubscriptions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...(subscriptions || [])]
      .map(sub => ({
        ...sub,
        daysLeft: differenceInDays(parseISO(sub.expiryDate), today),
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [subscriptions]);

  const nextExpiry = sortedSubscriptions.find(sub => sub.daysLeft >= 0);

  const getBadgeVariant = (daysLeft: number): "destructive" | "default" | "secondary" => {
    if (daysLeft < 0) return 'destructive';
    if (daysLeft <= 7) return 'default';
    return 'secondary';
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Repeat className="w-5 h-5" />
            Subscription Reminders
        </CardTitle>
        <CardDescription>
          {sortedSubscriptions.length > 0 
            ? `You have ${sortedSubscriptions.length} subscriptions. Next renewal is in ${nextExpiry?.daysLeft ?? 'N/A'} days.`
            : 'You have no subscriptions saved.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sortedSubscriptions.length > 0 ? (
           <ScrollArea className="h-[250px] w-full pr-4">
              <div className="space-y-3">
                {sortedSubscriptions.map((sub, index) => {
                    const feedback = getSubscriptionFeedback(sub.daysLeft);
                    const IconComponent = feedback.icon;

                    return (
                        <TooltipProvider key={sub.id}>
                           <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={`p-3 rounded-lg transition-colors border ${feedback.bgClass}`}
                           >
                            <div className="flex justify-between items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <IconComponent className={`w-6 h-6 ${feedback.iconClass}`} />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{feedback.tooltip}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <div className="flex-grow">
                                        <p className="font-semibold">{sub.name}</p>
                                        <div className="text-sm text-muted-foreground">
                                            <span>Expires: {new Date(sub.expiryDate).toLocaleDateString()}</span>
                                            {sub.cost && sub.cost > 0 && (
                                                <span className='font-bold ml-2'>{formatCurrency(convert(sub.cost))}</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <Badge variant={getBadgeVariant(sub.daysLeft)} className="shrink-0">
                                    {sub.daysLeft < 0 ? `Expired ${Math.abs(sub.daysLeft)}d ago` : `${sub.daysLeft}d left`}
                                </Badge>
                            </div>
                          </motion.div>
                        </TooltipProvider>
                    );
                })}
             </div>
           </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center h-[250px] text-muted-foreground gap-4">
            <BellOff className="w-12 h-12 text-muted-foreground/50" />
            <div className='text-center'>
                <p className="font-medium">No Subscriptions Found</p>
                <p className="text-sm">Add your subscriptions to get reminders.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

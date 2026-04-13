

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, PlusCircle, Trash2, Edit, TrendingUp, TrendingDown, Repeat } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { Subscription, SubscriptionCategory } from '@/lib/types';
import { SUBSCRIPTION_CATEGORIES } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/hooks/use-currency';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTaskState } from '@/hooks/use-task-state';
import { useAuth } from '@/hooks/use-auth';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const subscriptionSchema = z.object({
  name: z.string().min(1, 'Subscription name is required.'),
  startDate: z.date().optional(),
  expiryDate: z.date({ required_error: 'Expiry date is required.' }),
  cost: z.coerce.number().optional(),
  alertDays: z.coerce.number().min(0, 'Alert days must be a positive number.'),
  category: z.string().min(1, 'Category is required.'),
  billingCycle: z.enum(['monthly', 'yearly']),
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

function SubscriptionDialog({ open, onOpenChange, subscription, onSave }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription?: Subscription | null;
  onSave: (data: SubscriptionFormData, id?: string) => void;
}) {
  const { register, handleSubmit, control, formState: { errors }, reset } = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
        billingCycle: 'monthly',
        category: 'Other',
    }
  });
  const { symbol, convert, unconvert } = useCurrency();

  useEffect(() => {
    if (open) {
      reset({
        name: subscription?.name || '',
        startDate: subscription?.startDate ? parseISO(subscription.startDate) : undefined,
        expiryDate: subscription ? parseISO(subscription.expiryDate) : new Date(),
        cost: subscription?.cost ? convert(subscription.cost) : undefined,
        alertDays: subscription?.alertDays || 7,
        category: subscription?.category || 'Other',
        billingCycle: subscription?.billingCycle || 'monthly',
      });
    }
  }, [open, subscription, reset, convert]);

  const handleFormSubmit = (data: SubscriptionFormData) => {
    const dataToSave = {
        ...data,
        cost: data.cost ? unconvert(data.cost) : undefined,
    }
    onSave(dataToSave, subscription?.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{subscription ? 'Edit Subscription' : 'Add New Subscription'}</DialogTitle>
           <DialogDescription>
            Enter the details for your recurring subscription.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
          <div>
            <Label htmlFor="name">Subscription Name</Label>
            <Input id="name" {...register('name')} placeholder="e.g., Netflix" />
            {errors.name && <p className="text-destructive text-sm mt-1">{errors.name.message}</p>}
          </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
                control={control}
                name="category"
                render={({ field }) => (
                    <div>
                    <Label>Category</Label>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                            {SUBSCRIPTION_CATEGORIES.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.category && <p className="text-destructive text-sm mt-1">{errors.category.message}</p>}
                    </div>
                )}
            />
             <Controller
                control={control}
                name="billingCycle"
                render={({ field }) => (
                     <div>
                        <Label>Billing Cycle</Label>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select cycle" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="yearly">Yearly</SelectItem>
                            </SelectContent>
                        </Select>
                     </div>
                )}
            />
           </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <Label>Start Date (Optional)</Label>
              <Controller
                control={control}
                name="startDate"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn('w-full justify-start text-left font-normal', !field.value && 'text-muted-foreground')}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                  </Popover>
                )}
              />
            </div>
             <div>
                <Label>End/Renewal Date</Label>
                <Controller
                control={control}
                name="expiryDate"
                render={({ field }) => (
                    <Popover>
                    <PopoverTrigger asChild>
                        <Button
                        variant="outline"
                        className={cn('w-full justify-start text-left font-normal', !field.value && 'text-muted-foreground')}
                        >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                    </Popover>
                )}
                />
                {errors.expiryDate && <p className="text-destructive text-sm mt-1">{errors.expiryDate.message}</p>}
            </div>
          </div>
           <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div>
                <Label htmlFor="cost">Cost ({symbol})</Label>
                <Input id="cost" type="number" step="0.01" {...register('cost')} placeholder="e.g., 9.99"/>
              </div>
              <div>
                <Label htmlFor="alertDays">Remind me before (days)</Label>
                <Input id="alertDays" type="number" {...register('alertDays')} />
              </div>
           </div>
          <DialogFooter className="pt-4">
             <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
             <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function SubscriptionSummary({ subscriptions }: { subscriptions: Subscription[] }) {
    const { formatCurrency, convert } = useCurrency();
    
    const { totalMonthlyCost, totalAnnualCost } = useMemo(() => {
        let monthly = 0;
        let annually = 0;

        subscriptions.forEach(sub => {
            if (sub.cost && sub.cost > 0) {
                const convertedCost = convert(sub.cost);
                if (sub.billingCycle === 'monthly') {
                    monthly += convertedCost;
                    annually += convertedCost * 12;
                } else if (sub.billingCycle === 'yearly') {
                    monthly += convertedCost / 12;
                    annually += convertedCost;
                }
            }
        });
        return { totalMonthlyCost: monthly, totalAnnualCost: annually };
    }, [subscriptions, convert]);

    return (
        <div className="grid gap-4 md:grid-cols-3">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                    <Repeat className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{subscriptions.length}</div>
                    <p className="text-xs text-muted-foreground">Total recurring services</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Monthly Cost</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(totalMonthlyCost)}</div>
                    <p className="text-xs text-muted-foreground">Estimated recurring monthly expense</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Annual Cost</CardTitle>
                    <TrendingDown className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(totalAnnualCost)}</div>
                    <p className="text-xs text-muted-foreground">Projected expense over 12 months</p>
                </CardContent>
            </Card>
        </div>
    );
}


export default function ManageSubscriptions() {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useLocalStorage<Subscription[]>(`subscriptions_${user?.username}`, []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const { toast } = useToast();
  const { formatCurrency, convert } = useCurrency();
  const { updateTaskProgress } = useTaskState();

  const [sortOption, setSortOption] = useState('expiryDate-asc');
  const [filterCategory, setFilterCategory] = useState('all');

  const subs = subscriptions || [];

  const filteredSubscriptions = useMemo(() => {
    return subs.filter(sub => filterCategory === 'all' || sub.category === filterCategory);
  }, [subs, filterCategory]);
  
  const sortedSubscriptions = useMemo(() => {
    const [key, direction] = sortOption.split('-');

    return [...filteredSubscriptions].sort((a,b) => {
        let valA, valB;
        switch(key) {
            case 'expiryDate':
                valA = new Date(a.expiryDate).getTime();
                valB = new Date(b.expiryDate).getTime();
                break;
            case 'cost':
                valA = a.cost || 0;
                valB = b.cost || 0;
                break;
            case 'name':
            default:
                valA = a.name.toLowerCase();
                valB = b.name.toLowerCase();
                break;
        }

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
    });
  }, [filteredSubscriptions, sortOption]);

  const handleSaveSubscription = (data: SubscriptionFormData, id?: string) => {
    const subData = {
        name: data.name,
        startDate: data.startDate?.toISOString(),
        expiryDate: data.expiryDate.toISOString(),
        cost: data.cost,
        alertDays: data.alertDays,
        category: data.category as SubscriptionCategory,
        billingCycle: data.billingCycle,
    };

    if (id) {
        // Update
        setSubscriptions(s => (s || []).map(sub => sub.id === id ? { ...sub, ...subData } : sub));
        toast({ title: 'Subscription updated!' });
    } else {
        // Add
        setSubscriptions(s => [{id: crypto.randomUUID(), ...subData }, ...(s || [])]);
        toast({ title: 'Subscription added!' });
        updateTaskProgress('addThreeSubscriptions', 1);
    }
  };
  
  const handleOpenDialog = (sub?: Subscription | null) => {
    setSelectedSubscription(sub || null);
    setIsDialogOpen(true);
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions(s => (s || []).filter(sub => sub.id !== id));
    toast({ title: 'Subscription deleted.' });
  };

  return (
    <>
      <SubscriptionSummary subscriptions={subs} />
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle>Your Subscriptions</CardTitle>
            <CardDescription>You have {sortedSubscriptions.length} subscription(s) matching your filters.</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
             <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full sm:w-[150px]">
                    <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {SUBSCRIPTION_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                </SelectContent>
             </Select>
             <Select value={sortOption} onValueChange={setSortOption}>
                <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="expiryDate-asc">Expiry Date (Asc)</SelectItem>
                    <SelectItem value="expiryDate-desc">Expiry Date (Desc)</SelectItem>
                    <SelectItem value="cost-desc">Cost (High to Low)</SelectItem>
                    <SelectItem value="cost-asc">Cost (Low to High)</SelectItem>
                    <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                    <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                </SelectContent>
             </Select>
             <Button onClick={() => handleOpenDialog()} className="w-full sm:w-auto">
                <PlusCircle className="mr-2" /> Add
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedSubscriptions.length > 0 ? (
            sortedSubscriptions.map((sub) => {
                const daysLeft = differenceInDays(parseISO(sub.expiryDate), new Date());
                const convertedCost = sub.cost ? convert(sub.cost) : 0;
                return (
                    <div key={sub.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4 gap-4">
                        <div className="flex-grow">
                            <p className="font-semibold">{sub.name}</p>
                            <p className="text-sm text-muted-foreground space-x-2">
                                <span>{sub.category}</span>
                                <span>&bull;</span>
                                <span>Renews on {format(parseISO(sub.expiryDate), 'PPP')}</span>
                                {sub.cost && sub.cost > 0 && <span>&bull;</span>}
                                {sub.cost && sub.cost > 0 && (
                                    <span>
                                        {formatCurrency(convertedCost)}
                                        <span className="text-xs">/{sub.billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                                    </span>
                                )}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                             <div className={`text-sm font-medium flex-grow text-left sm:pr-4 ${daysLeft < 7 ? 'text-destructive' : ''}`}>
                                {daysLeft >= 0 ? `${daysLeft} days left` : `Expired ${Math.abs(daysLeft)} days ago`}
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(sub)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteSubscription(sub.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )
            })
            ) : (
            <p className="text-center text-muted-foreground py-8">No subscriptions match your current filters.</p>
            )}
          </div>
        </CardContent>
      </Card>
      <SubscriptionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        subscription={selectedSubscription}
        onSave={handleSaveSubscription}
      />
    </>
  );
}

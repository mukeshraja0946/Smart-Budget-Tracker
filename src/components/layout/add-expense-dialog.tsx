

'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { EXPENSE_CATEGORIES } from '@/lib/local-database';
import type { Expense } from '@/lib/types';
import VoiceInputButton from './voice-input-button';
import type { VoiceToTextExpenseEntryOutput } from '@/ai/flows/voice-to-text-expense-entry';
import { useCurrency } from '@/hooks/use-currency.tsx';

const formSchema = z.object({
  date: z.date({
    required_error: 'A date is required.',
  }),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
  category: z.string().min(1, 'Please select a category.'),
  notes: z.string().optional(),
});

type AddExpenseDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (expense: Omit<Expense, 'id'>, id?: string) => void;
  expense: Expense | null;
};

const defaultFormValues = {
    date: new Date(),
    amount: 0,
    category: '',
    notes: '',
};

export default function AddExpenseDialog({ open, onOpenChange, onSave, expense }: AddExpenseDialogProps) {
  const { toast } = useToast();
  const { formatCurrency, unconvert, convert, symbol } = useCurrency();
  const isEditing = !!expense;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
  });
  
  useEffect(() => {
    if (open && expense) {
      form.reset({
        date: parseISO(expense.date),
        amount: convert(expense.amount),
        category: expense.category,
        notes: expense.notes || '',
      });
    } else if (open) {
      form.reset(defaultFormValues);
    }
  }, [open, expense, form, convert]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const newExpense = {
      ...values,
      date: format(values.date, 'yyyy-MM-dd'),
      amount: unconvert(values.amount), 
    };
    onSave(newExpense, expense?.id);
    toast({
      title: isEditing ? 'Expense Updated' : 'Expense Added',
      description: `Successfully ${isEditing ? 'updated' : 'added'} an expense of ${formatCurrency(values.amount)}.`,
    });
    form.reset(defaultFormValues);
    onOpenChange(false);
  }

  const handleVoiceData = (data: VoiceToTextExpenseEntryOutput) => {
    if (data.isComplete) {
      form.setValue('date', new Date(data.date || new Date().toISOString()));
      form.setValue('amount', data.amount);
      if (EXPENSE_CATEGORIES.map(c => c.toLowerCase()).includes(data.category.toLowerCase())) {
        const matchingCategory = EXPENSE_CATEGORIES.find(c => c.toLowerCase() === data.category.toLowerCase());
        form.setValue('category', matchingCategory!);
      } else if(data.category) {
         form.setValue('category', data.category);
      }
      form.setValue('notes', data.notes || '');
      toast({
        title: 'Expense data populated',
        description: 'Review and save your expense.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Voice recognition failed',
        description: 'Could not extract all required expense details. Please try again or enter manually.',
      });
    }
  };
  
  // Reset form when dialog is closed without saving
  useEffect(() => {
    if (!open) {
      form.reset(defaultFormValues);
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update your expense details below.' : `Enter your expense details below, or use the voice input. Amounts are in your default currency (${symbol}).`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date('1900-01-01')
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount ({symbol})</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} onChange={e => field.onChange(e.target.valueAsNumber || 0)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Coffee with Jane" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4 flex-col gap-2 sm:flex-row sm:justify-between sm:items-center w-full">
              {!isEditing && <VoiceInputButton onData={handleVoiceData} />}
              <div className="flex sm:justify-end gap-2">
                 <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                 <Button type="submit">{isEditing ? 'Save Changes' : 'Save Expense'}</Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

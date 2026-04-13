
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrency } from '@/hooks/use-currency';
import type { Goal } from '@/lib/types';

const formSchema = z.object({
  monthlySalary: z.coerce.number().min(0, 'Monthly salary must be a positive number.'),
  yearlyGoal: z.coerce.number().min(0, 'Yearly savings goal must be a positive number.'),
  startMonth: z.coerce.number().min(0).max(11),
});

type FormValues = z.infer<typeof formSchema>;

type EditGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal | null;
  onSave: (newGoal: Omit<Goal, 'monthlyOverrides'>) => void;
};

const getMonthName = (monthIndex: number) => new Date(2000, monthIndex).toLocaleString('default', { month: 'long' });

export default function EditGoalDialog({ open, onOpenChange, goal, onSave }: EditGoalDialogProps) {
  const { symbol, convert, unconvert } = useCurrency();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        monthlySalary: 0,
        yearlyGoal: 0,
        startMonth: new Date().getMonth()
    }
  });

  useEffect(() => {
    if (open && goal) {
      form.reset({
        monthlySalary: convert(goal.monthlySalary),
        yearlyGoal: convert(goal.yearlyGoal),
        startMonth: goal.startMonth,
      });
    }
  }, [open, goal, convert, form]);

  const onSubmit = (values: FormValues) => {
    onSave({
      monthlySalary: unconvert(values.monthlySalary),
      yearlyGoal: unconvert(values.yearlyGoal),
      startMonth: values.startMonth,
    });
  };
  
  const months = Array.from({ length: 12 }, (_, i) => i);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Financial Goal</DialogTitle>
          <DialogDescription>
            Update your monthly salary and yearly savings goal. Amounts are in your default currency ({symbol}).
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="monthlySalary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monthly Salary ({symbol})</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="yearlyGoal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Yearly Savings Goal ({symbol})</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startMonth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fiscal Year Start</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} value={String(field.value)}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a month" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {months.map((monthIndex) => (
                        <SelectItem key={monthIndex} value={String(monthIndex)}>
                          {getMonthName(monthIndex)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Goal</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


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
import { useCurrency } from '@/hooks/use-currency';

const formSchema = z.object({
  savedAmount: z.coerce.number().min(0, 'Saved amount must be a positive number.').optional(),
});

type FormValues = z.infer<typeof formSchema>;

type EditMonthlySavingDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  monthName: string;
  currentSaving?: number;
  onSave: (savedAmount: number) => void;
  onRevert: () => void;
};

export default function EditMonthlySavingDialog({ open, onOpenChange, monthName, currentSaving, onSave, onRevert }: EditMonthlySavingDialogProps) {
  const { symbol, convert, unconvert } = useCurrency();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (open) {
      const convertedSaving = currentSaving !== undefined ? convert(currentSaving) : undefined;
      form.setValue('savedAmount', convertedSaving);
    }
  }, [open, currentSaving, convert, form]);

  const onSubmit = (values: FormValues) => {
    if(values.savedAmount !== undefined){
      onSave(unconvert(values.savedAmount));
    }
  };
  
  const handleRevert = () => {
    onRevert();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Monthly Savings</DialogTitle>
          <DialogDescription>
            Enter the actual amount you saved in {monthName}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="savedAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount Saved ({symbol})</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Leave empty for 'Pending'"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === '' ? undefined : parseFloat(value));
                      }}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4 justify-between">
                <div>
                    <Button type="button" variant="destructive" onClick={handleRevert} disabled={currentSaving === undefined}>Revert to Pending</Button>
                </div>
                <div className="flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit">Save Amount</Button>
                </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

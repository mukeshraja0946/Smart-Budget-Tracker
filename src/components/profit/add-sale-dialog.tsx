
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Sale } from '@/lib/types';
import { useCurrency } from '@/hooks/use-currency';

const formSchema = z.object({
  date: z.date({ required_error: 'A date is required.' }),
  product: z.string().min(1, 'Product name is required.'),
  customerName: z.string().min(1, 'Customer name is required.'),
  revenue: z.coerce.number().min(0, 'Revenue must be a positive number.'),
  cost: z.coerce.number().min(0, 'Cost must be a positive number.'),
}).refine(data => data.revenue >= data.cost, {
    message: "Revenue cannot be less than cost.",
    path: ["revenue"],
});

type FormValues = z.infer<typeof formSchema>;

type AddSaleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (sale: Omit<Sale, 'id' | 'profit'>, id?: string) => void;
  sale: Sale | null;
};

const defaultFormValues = {
    date: new Date(),
    product: '',
    customerName: '',
    revenue: 0,
    cost: 0,
};

export default function AddSaleDialog({ open, onOpenChange, onSave, sale }: AddSaleDialogProps) {
  const { toast } = useToast();
  const { formatCurrency, unconvert, convert, symbol } = useCurrency();
  const isEditing = !!sale;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
  });
  
  useEffect(() => {
    if (open) {
        if(sale) {
            form.reset({
                date: parseISO(sale.date),
                product: sale.product,
                customerName: sale.customerName,
                revenue: convert(sale.revenue),
                cost: convert(sale.cost),
            });
        } else {
             form.reset(defaultFormValues);
        }
    }
  }, [open, sale, form, convert]);

  function onSubmit(values: FormValues) {
    const newSale = {
      ...values,
      date: format(values.date, 'yyyy-MM-dd'),
      revenue: unconvert(values.revenue), 
      cost: unconvert(values.cost),
    };
    onSave(newSale, sale?.id);
    toast({
      title: isEditing ? 'Sale Updated' : 'Sale Added',
      description: `Successfully ${isEditing ? 'updated' : 'added'} a sale for ${values.product}.`,
    });
    form.reset(defaultFormValues);
    onOpenChange(false);
  }
  
  // Reset form when dialog is closed without saving
  useEffect(() => {
    if (!open) {
      form.reset(defaultFormValues);
    }
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Sale' : 'Add New Sale'}</DialogTitle>
          <DialogDescription>
            Enter the details for the transaction. Profit will be calculated automatically.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Sale</FormLabel>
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
                          {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="product"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., T-Shirt" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Customer Name</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g., John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="revenue"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Total Revenue ({symbol})</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="cost"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Total Cost ({symbol})</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0.00" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <DialogFooter className="pt-4">
                 <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                 <Button type="submit">{isEditing ? 'Save Changes' : 'Add Sale'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

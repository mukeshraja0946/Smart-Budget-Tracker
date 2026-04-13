
'use client';

import { useEffect, useState } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Note, Expense, NoteCategory } from '@/lib/types';
import { NOTE_CATEGORIES } from '@/lib/types';
import { useTaskState } from '@/hooks/use-task-state';

const formSchema = z.object({
  text: z.string().min(1, 'Note content cannot be empty.'),
  category: z.string().min(1, 'Please select a category.'),
  expenseId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

type AddNoteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  note: Note | null;
  onSave: (noteData: Omit<Note, 'id' | 'createdAt'>, id?: string) => void;
  expenses: Expense[];
};

const NONE_VALUE = '_none_';

export default function AddNoteDialog({ open, onOpenChange, note, onSave, expenses }: AddNoteDialogProps) {
  const { updateTaskProgress } = useTaskState();
  const isEditing = !!note;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: '',
      category: 'General',
      expenseId: NONE_VALUE,
    },
  });

  useEffect(() => {
    if (open) {
      if (note) {
        form.reset({
          text: note.text,
          category: note.category,
          expenseId: note.expenseId || NONE_VALUE,
        });
      } else {
        form.reset({
          text: '',
          category: 'General',
          expenseId: NONE_VALUE,
        });
      }
    }
  }, [open, note, form]);

  const onSubmit = (values: FormValues) => {
    onSave({
        ...values,
        category: values.category as NoteCategory,
        expenseId: values.expenseId === NONE_VALUE ? undefined : values.expenseId,
    }, note?.id);
    
    if (!isEditing) {
        updateTaskProgress('addFiveNotes', 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Note' : 'Add New Note'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update your note details below.' : 'Create a new note to keep track of your thoughts.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Type your note here."
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            {NOTE_CATEGORIES.map(category => (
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
                    name="expenseId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Link to Expense (Optional)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an expense" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value={NONE_VALUE}>None</SelectItem>
                                {expenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(expense => (
                                    <SelectItem key={expense.id} value={expense.id}>
                                        {new Date(expense.date).toLocaleDateString()} - {expense.notes || expense.category}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
             </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">{isEditing ? 'Save Changes' : 'Save Note'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

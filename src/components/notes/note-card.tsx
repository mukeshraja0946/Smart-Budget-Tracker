
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Edit, Sparkles, Lightbulb, ClipboardCheck, Loader2 } from 'lucide-react';
import type { Note } from '@/lib/types';
import { analyzeNote, type Action } from '@/ai/flows/analyze-note-flow';
import { useToast } from '@/hooks/use-toast';
import { useExpenses } from '@/hooks/use-expenses';

type NoteCardProps = {
    note: Note;
    onEdit: () => void;
    onDelete: () => void;
};

export default function NoteCard({ note, onEdit, onDelete }: NoteCardProps) {
    const [actions, setActions] = useState<Action[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const { toast } = useToast();
    const { addOrUpdateExpense, setIsDialogOpen } = useExpenses();


    const handleAnalyzeAction = async () => {
        setIsAnalyzing(true);
        try {
            const result = await analyzeNote({ noteText: note.text });
            setActions(result.actions);
            if (result.actions.length === 0) {
                toast({ title: "No actions found in this note." });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: "Error analyzing note." });
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const handleAddExpenseAction = (action: Action) => {
        if (action.type !== 'expense') return;
        
        addOrUpdateExpense({
            date: new Date().toISOString().split('T')[0],
            amount: action.amount || 0,
            category: action.category || 'Other',
            notes: action.description,
        });
        
        toast({
            title: "Expense Added",
            description: `Expense from note was added. You can edit it from the dialog.`
        });

        setIsDialogOpen(true);
        // Clear this action
        setActions(prev => prev.filter(a => a !== action));
    };

    const getCategoryVariant = (category: string) => {
        switch(category) {
            case 'To-Do': return 'default';
            case 'Reminder': return 'destructive';
            case 'Idea': return 'secondary';
            default: return 'outline';
        }
    }


  return (
    <Card className="flex flex-col">
        <CardHeader className="flex-row items-start justify-between">
            <Badge variant={getCategoryVariant(note.category)}>{note.category}</Badge>
            <div className="flex gap-1">
                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit note</span>
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete note</span>
                </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-grow">
            <p className="text-sm whitespace-pre-wrap">{note.text}</p>
        </CardContent>
        <CardFooter className="flex-col items-start gap-3">
             <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                 <Button size="sm" variant="outline" onClick={handleAnalyzeAction} disabled={isAnalyzing}>
                    {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Analyze
                </Button>
            </div>

            {actions.length > 0 && (
                <div className="w-full space-y-2 pt-3 border-t">
                    <h4 className="font-semibold text-sm">Suggested Actions:</h4>
                    {actions.map((action, index) => (
                        <div key={index} className="flex items-center justify-between gap-2 p-2 bg-muted/50 rounded-md text-sm">
                            <div className="flex items-center gap-2">
                                {action.type === 'expense' ? <ClipboardCheck className="h-4 w-4 text-primary" /> : <Lightbulb className="h-4 w-4 text-yellow-500" />}
                                <span>{action.description}</span>
                            </div>
                            {action.type === 'expense' && (
                                <Button size="xs" onClick={() => handleAddExpenseAction(action)}>Add Expense</Button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </CardFooter>
    </Card>
  );
}


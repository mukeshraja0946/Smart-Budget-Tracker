
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Note, Expense } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import AddNoteDialog from '@/components/notes/add-note-dialog';
import NoteCard from '@/components/notes/note-card';
import { NOTE_CATEGORIES } from '@/lib/types';
import { PlusCircle } from 'lucide-react';
import { useIsClient } from '@/hooks/use-is-client';


export default function NotesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isClient = useIsClient();

  const [notes, setNotes] = useLocalStorage<Note[]>(`notes_${user?.username}`, []);
  const [expenses] = useLocalStorage<Expense[]>(`expenses_${user?.username}`, []);
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    }
  }, [user, router]);

  const handleSaveNote = useCallback((noteData: Omit<Note, 'id' | 'createdAt'>, id?: string) => {
    if (id) {
      // Update
      setNotes(prev => (prev || []).map(note => note.id === id ? { ...note, ...noteData, createdAt: new Date().toISOString(), id } : note));
      toast({ title: 'Note Updated' });
    } else {
      // Add
      const newNote = { ...noteData, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      setNotes(prev => [newNote, ...(prev || [])]);
      toast({ title: 'Note Saved' });
    }
    setIsDialogOpen(false);
    setEditingNote(null);
  }, [setNotes, toast]);

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsDialogOpen(true);
  };

  const handleAddNewNote = () => {
    setEditingNote(null);
    setIsDialogOpen(true);
  }

  const handleDeleteNote = (id: string) => {
    setNotes((prevNotes) => (prevNotes || []).filter(note => note.id !== id));
    toast({
      title: 'Note Deleted',
    });
  };

  const sortedNotes = [...(notes || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const filteredNotes = filter === 'all' ? sortedNotes : sortedNotes.filter(note => note.category === filter);

  if (!isClient || !user) {
    return null;
  }

  return (
    <>
      <div className="flex flex-col gap-8">
        <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">Personal Notes</h1>
              <p className="text-muted-foreground">Jot down your financial thoughts, ideas, and reminders.</p>
            </div>
            <Button onClick={handleAddNewNote}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Note
            </Button>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Filter Notes</CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="flex flex-wrap gap-2">
                    <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All</Button>
                    {NOTE_CATEGORIES.map(cat => (
                        <Button key={cat} variant={filter === cat ? 'default' : 'outline'} onClick={() => setFilter(cat)}>{cat}</Button>
                    ))}
                 </div>
            </CardContent>
        </Card>
        
        <div>
            <h2 className="text-2xl font-bold font-headline mb-4">Your Notes</h2>
            {filteredNotes.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onEdit={() => handleEditNote(note)}
                    onDelete={() => handleDeleteNote(note.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                <p className="font-medium">No notes found</p>
                <p className="text-sm">You have no notes matching the current filter.</p>
              </div>
            )}
        </div>
      </div>
      <AddNoteDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSaveNote}
        note={editingNote}
        expenses={expenses || []}
      />
    </>
  );
}

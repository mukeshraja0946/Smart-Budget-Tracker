
'use server';
/**
 * @fileOverview This file defines a Genkit flow for analyzing text notes to extract actionable items.
 *
 * It includes:
 * - analyzeNote: The main function to analyze a note.
 * - AnalyzeNoteInput: The input type for the flow.
 * - AnalyzeNoteOutput: The output type for the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeNoteInputSchema = z.object({
  noteText: z.string().describe('The text content of the note to analyze.'),
});
export type AnalyzeNoteInput = z.infer<typeof AnalyzeNoteInputSchema>;

const ActionSchema = z.object({
    type: z.enum(['todo', 'expense']).describe('The type of action identified.'),
    description: z.string().describe('A brief description of the action.'),
    amount: z.number().optional().describe('The estimated amount for an expense action.'),
    category: z.string().optional().describe('A suggested category for an expense action.'),
});

const AnalyzeNoteOutputSchema = z.object({
  actions: z.array(ActionSchema).describe('A list of actionable items found in the note.'),
});
export type AnalyzeNoteOutput = z.infer<typeof AnalyzeNoteOutputSchema>;
export type Action = z.infer<typeof ActionSchema>;


export async function analyzeNote(
  input: AnalyzeNoteInput
): Promise<AnalyzeNoteOutput> {
  return analyzeNoteFlow(input);
}

const analyzeNotePrompt = ai.definePrompt({
  name: 'analyzeNotePrompt',
  input: { schema: AnalyzeNoteInputSchema },
  output: { schema: AnalyzeNoteOutputSchema },
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are an assistant that analyzes text to find actionable items like to-do tasks or expenses.
Analyze the following note content.
If you find something that looks like a task, create a 'todo' action.
If you find something that looks like a purchase or expense, create an 'expense' action and extract the amount if possible.
If no actions are found, return an empty array for "actions".

Note Text:
"{{noteText}}"
`,
});

const analyzeNoteFlow = ai.defineFlow(
  {
    name: 'analyzeNoteFlow',
    inputSchema: AnalyzeNoteInputSchema,
    outputSchema: AnalyzeNoteOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await analyzeNotePrompt(input);
      return output!;
    } catch (error) {
      console.error('Error in analyzeNoteFlow:', error);
      // Return an empty list of actions in case of an error
      return {
        actions: [],
      };
    }
  }
);

'use server';
/**
 * @fileOverview This file defines a Genkit flow for converting voice input to text for expense entry.
 *
 * It includes:
 * - voiceToTextExpenseEntry: The main function to convert voice input to structured expense data.
 * - VoiceToTextExpenseEntryInput: The input type for the voiceToTextExpenseEntry function.
 * - VoiceToTextExpenseEntryOutput: The output type for the voiceToTextExpenseEntry function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToTextExpenseEntryInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      "A voice recording of the expense details, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VoiceToTextExpenseEntryInput = z.infer<
  typeof VoiceToTextExpenseEntryInputSchema
>;

const VoiceToTextExpenseEntryOutputSchema = z.object({
  date: z.string().describe('The date of the expense (YYYY-MM-DD).'),
  amount: z.number().describe('The amount of the expense.'),
  category: z.string().describe('The category of the expense.'),
  notes: z.string().optional().describe('Any additional notes about the expense.'),
  isComplete: z
    .boolean()
    .describe(
      'True if all fields (date, amount, category) were successfully extracted, otherwise false.'
    ),
});
export type VoiceToTextExpenseEntryOutput = z.infer<
  typeof VoiceToTextExpenseEntryOutputSchema
>;

export async function voiceToTextExpenseEntry(
  input: VoiceToTextExpenseEntryInput
): Promise<VoiceToTextExpenseEntryOutput> {
  return voiceToTextExpenseEntryFlow(input);
}

const voiceToTextExpenseEntryPrompt = ai.definePrompt({
  name: 'voiceToTextExpenseEntryPrompt',
  input: {schema: VoiceToTextExpenseEntryInputSchema},
  output: {schema: VoiceToTextExpenseEntryOutputSchema},
  prompt: `You are a helpful assistant designed to extract expense information from voice recordings. Extract the date, amount, category, and any notes from the following voice recording. Return isComplete as true if date, amount, and category are found, otherwise false. If the recording does not contain valid data, make isComplete false and return empty fields.

Voice Recording: {{media url=voiceDataUri}}

Output in JSON format. Date must be YYYY-MM-DD format. If you cannot extract a field, return null for the field. Make sure that the category is one word only.
`,
});

const voiceToTextExpenseEntryFlow = ai.defineFlow(
  {
    name: 'voiceToTextExpenseEntryFlow',
    inputSchema: VoiceToTextExpenseEntryInputSchema,
    outputSchema: VoiceToTextExpenseEntryOutputSchema,
  },
  async input => {
    try {
      const {output} = await voiceToTextExpenseEntryPrompt(input);
      return output!;
    } catch (error) {
      console.error('Error in voiceToTextExpenseEntryFlow:', error);
      return {
        date: '',
        amount: 0,
        category: '',
        notes: '',
        isComplete: false,
      };
    }
  }
);

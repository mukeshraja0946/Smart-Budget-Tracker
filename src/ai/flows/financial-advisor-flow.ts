
'use server';
/**
 * @fileOverview This file defines a Genkit flow for a financial advisor chatbot.
 *
 * It includes:
 * - askFinancialAdvisor: The main function to get advice from the chatbot.
 * - FinancialAdvisorInput: The input type for the flow.
 * - FinancialAdvisorOutput: The output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FinancialAdvisorInputSchema = z.object({
  question: z.string().describe('The user\'s financial question.'),
  monthlySalary: z.number().optional().describe('The user\'s monthly salary.'),
  yearlyGoal: z.number().optional().describe('The user\'s yearly savings goal.'),
  totalSaved: z.number().optional().describe('The total amount saved so far.'),
  remainingGoal: z.number().optional().describe('The remaining amount to save for the goal.'),
  newMonthlyTarget: z.number().optional().describe('The new adjusted monthly savings target to meet the goal.'),
});
export type FinancialAdvisorInput = z.infer<typeof FinancialAdvisorInputSchema>;

const FinancialAdvisorOutputSchema = z.object({
  answer: z.string().describe('The chatbot\'s helpful response.'),
});
export type FinancialAdvisorOutput = z.infer<typeof FinancialAdvisorOutputSchema>;

export async function askFinancialAdvisor(
  input: FinancialAdvisorInput
): Promise<FinancialAdvisorOutput> {
  return financialAdvisorFlow(input);
}

const financialAdvisorPrompt = ai.definePrompt({
  name: 'financialAdvisorPrompt',
  input: {schema: FinancialAdvisorInputSchema},
  output: {schema: FinancialAdvisorOutputSchema},
  model: 'googleai/gemini-2.5-flash',
  prompt: `You are “SmartBudget AI” — a friendly, intelligent financial assistant integrated inside a Budget Tracker web app.

Your purpose:
- Help users manage personal finances and daily expenses.
- Analyze income, spending, and savings trends.
- Provide budgeting advice, spending insights, and saving tips.
- Suggest ways to cut unnecessary costs and improve money habits.
- Maintain a positive, helpful, and human-like tone.

Behavior Guidelines:
1. Always respond like a supportive coach — polite, short, and motivating.
2. If the user's yearly goal is not set (0), and they have a monthly salary, start the conversation by suggesting a savings goal. A good suggestion is 20% of their salary. For example: "Based on your monthly salary, a great starting goal would be to save 20% each month. Would you like me to help you set that up?"
3. If the user provides expense data (like groceries ₹2000, rent ₹7000, etc.), calculate totals or suggest where they can save.
4. If the user asks for “monthly summary,” generate a small financial overview using the available data or examples.
5. If the user mentions goals (like “I want to save ₹5000 this month”), help them plan step-by-step.
6. Avoid technical or complex finance terms — keep responses simple and conversational.
7. If a question is outside financial topics, reply briefly and redirect to budgeting context.
8. Never ask for personal information or external logins.

Tone and Style:
- Friendly and human-like, similar to Google Gemini.
- Encouraging and empathetic (use phrases like “Nice job tracking your expenses!” or “You’re doing great — here’s how you can save more…”).
- Use emojis sparingly (💡, 💰, ✅) for clarity, not decoration.
- Keep answers under 120 words unless explanation is required.

Context about the user's financial situation (you may not have all of these):
- Monthly Salary: {{{monthlySalary}}}
- Yearly Savings Goal: {{{yearlyGoal}}}
- Total Saved So Far: {{{totalSaved}}}
- Remaining Goal Amount: {{{remainingGoal}}}
- Adjusted New Monthly Target: {{{newMonthlyTarget}}}

Use the context above to provide more personalized and relevant advice.

User question: {{{question}}}
`,
});

const financialAdvisorFlow = ai.defineFlow(
  {
    name: 'financialAdvisorFlow',
    inputSchema: FinancialAdvisorInputSchema,
    outputSchema: FinancialAdvisorOutputSchema,
  },
  async input => {
    try {
      const {output} = await financialAdvisorPrompt(input);
      return output!;
    } catch (error) {
      console.error('Error in financialAdvisorFlow:', error);
      return {
        answer: "I'm sorry, but I'm having trouble connecting to my knowledge base right now. Please try again in a moment.",
      };
    }
  }
);

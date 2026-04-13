
'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { askFinancialAdvisor } from '@/ai/flows/financial-advisor-flow';
import { ScrollArea } from '@/components/ui/scroll-area';

type Message = {
  sender: 'user' | 'bot';
  text: string;
};

type FinancialAdvisorChatbotProps = {
  monthlySalary: number;
  yearlyGoal: number;
  totalSaved: number;
  remainingGoal: number;
  newMonthlyTarget: number;
};

export default function FinancialAdvisorChatbot({
  monthlySalary,
  yearlyGoal,
  totalSaved,
  remainingGoal,
  newMonthlyTarget
}: FinancialAdvisorChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const initialPrompt = yearlyGoal === 0 && monthlySalary > 0 
    ? "Suggest a savings goal for me."
    : "Hello! Ask me anything about your goals.";
  
  useEffect(() => {
    // Let the AI provide the initial message.
    const getInitialMessage = async () => {
        setIsLoading(true);
        try {
            const response = await askFinancialAdvisor({
              question: "Greet the user and give them a starting tip.",
              monthlySalary,
              yearlyGoal,
              totalSaved,
              remainingGoal,
              newMonthlyTarget
            });
            const botMessage: Message = { sender: 'bot', text: response.answer };
            setMessages([botMessage]);
        } catch (error) {
            const errorMessage: Message = { sender: 'bot', text: "Hello! I'm your financial assistant. Ask me anything about budgeting, saving, or investing." };
            setMessages([errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    getInitialMessage();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlySalary, yearlyGoal]);

  const handleSendMessage = async () => {
    if (input.trim() === '') return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await askFinancialAdvisor({ 
        question: input,
        monthlySalary,
        yearlyGoal,
        totalSaved,
        remainingGoal,
        newMonthlyTarget
      });
      const botMessage: Message = { sender: 'bot', text: response.answer };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = { sender: 'bot', text: "Sorry, I couldn't get a response. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-grow h-[200px] mb-4 pr-4">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}
            >
              {msg.sender === 'bot' && (
                <div className="p-2 bg-primary rounded-full text-primary-foreground shrink-0 mt-1">
                    <Sparkles className="w-4 h-4" />
                </div>
              )}
               <div className={`p-3 rounded-lg max-w-[85%] ${msg.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && messages.length > 0 && (
             <div className="flex items-start gap-3">
                <div className="p-2 bg-primary rounded-full text-primary-foreground shrink-0 mt-1">
                    <Sparkles className="w-4 h-4" />
                </div>
                <div className="bg-muted p-3 rounded-lg max-w-[80%] flex items-center">
                    <Loader2 className="w-4 h-4 animate-spin" />
                </div>
             </div>
          )}
        </div>
      </ScrollArea>
      <div className="flex items-center gap-2">
        <Input
          type="text"
          placeholder="Ask a financial question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
          disabled={isLoading}
        />
        <Button onClick={handleSendMessage} disabled={isLoading}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

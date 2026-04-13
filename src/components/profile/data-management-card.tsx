
'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Upload, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { defaultUserDatabase } from '@/lib/local-database';
import { useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import { CURRENCY_SYMBOLS } from '@/hooks/use-currency';

const USER_DATA_KEYS = Object.keys(defaultUserDatabase);

// Helper function to format data into a readable string
const formatDataAsText = (data: { [key: string]: any }, username: string): string => {
    let report = `Budget Tracker - Data Report\n`;
    report += `User: ${username}\n`;
    report += `Export Date: ${format(new Date(), 'PPP p')}\n`;
    report += `==================================================\n\n`;

    // User Profile
    const profile = data['user-profile'];
    if (profile) {
        report += `USER PROFILE\n`;
        report += `-------------------\n`;
        report += `Name: ${profile.displayName || 'N/A'}\n`;
        report += `Email: ${profile.email || 'N/A'}\n`;
        report += `Date of Birth: ${profile.dob ? format(parseISO(profile.dob), 'PPP') : 'N/A'}\n`;
        report += `\n`;
    }

    // App Settings from the raw data
    const currency = data['currency'] || 'USD';
    const symbol = CURRENCY_SYMBOLS[currency] || '$';
    const monthlyBudget = data['monthlyBudget'];
    if (currency || monthlyBudget !== undefined) {
        report += `APP SETTINGS\n`;
        report += `-------------------\n`;
        report += `Currency: ${currency}\n`;
        report += `Monthly Budget: ${symbol}${monthlyBudget.toFixed(2)}\n`;
        report += `\n`;
    }
    
    // Expenses
    const expenses = (data['expenses'] || []).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (expenses.length > 0) {
        report += `EXPENSES (${expenses.length})\n`;
        report += `-------------------\n`;
        expenses.forEach((exp: any) => {
            report += `${format(parseISO(exp.date), 'yyyy-MM-dd')} | ${exp.category.padEnd(15)} | ${symbol}${exp.amount.toFixed(2).padStart(8)} | ${exp.notes || ''}\n`;
        });
        report += `\n`;
    }

    // Subscriptions
    const subscriptions = data['subscriptions'] || [];
    if (subscriptions.length > 0) {
        report += `SUBSCRIPTIONS (${subscriptions.length})\n`;
        report += `-------------------\n`;
        subscriptions.forEach((sub: any) => {
            report += `${sub.name.padEnd(20)} | Expires: ${format(parseISO(sub.expiryDate), 'yyyy-MM-dd')} | Cost: ${sub.cost ? symbol + sub.cost.toFixed(2) : 'N/A'}\n`;
        });
        report += `\n`;
    }

    // Goals
    const goal = data['savingGoal'];
    if (goal && (goal.yearlyGoal > 0 || goal.monthlySalary > 0)) {
        report += `SAVINGS GOAL SUMMARY\n`;
        report += `-------------------\n`;
        report += `Yearly Goal: ${symbol}${goal.yearlyGoal.toFixed(2)}\n`;
        report += `Monthly Salary: ${symbol}${goal.monthlySalary.toFixed(2)}\n`;
        report += `Fiscal Year Starts: ${format(new Date(2000, goal.startMonth), 'MMMM')}\n`;
        if (goal.monthlyOverrides && Object.keys(goal.monthlyOverrides).length > 0) {
            report += `\nMonthly Saved Amounts:\n`;
             Object.entries(goal.monthlyOverrides).forEach(([monthIndex, amount]) => {
                const monthName = format(new Date(2000, parseInt(monthIndex)), 'MMMM');
                report += ` - ${monthName}: ${symbol}${(amount as number).toFixed(2)}\n`;
            });
        }
        report += `\n`;
    }

    // Notes
    const notes = (data['notes'] || []).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    if (notes.length > 0) {
        report += `NOTES (${notes.length})\n`;
        report += `-------------------\n`;
        notes.forEach((note: any) => {
            report += `${format(parseISO(note.createdAt), 'yyyy-MM-dd HH:mm')}: ${note.text}\n`;
        });
        report += `\n`;
    }
    
    report += `==================================================\n`;
    report += `End of Report\n`;

    return report;
};


export default function DataManagementCard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    if (!user) return;
    try {
      const userData: { [key: string]: any } = {};
      USER_DATA_KEYS.forEach(key => {
        const localStorageKey = `${key}_${user.username}`;
        const data = localStorage.getItem(localStorageKey);
        if (data) {
          userData[key.replace(`_${user.username}`, '')] = JSON.parse(data);
        }
      });

      const textReport = formatDataAsText(userData, user.username);
      const blob = new Blob([textReport], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget-tracker-report-${user.username}-${format(new Date(), 'dd-MMM-yyyy')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: 'Export Successful',
        description: 'Your data report has been downloaded.',
      });
    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: 'destructive',
        title: 'Export Failed',
        description: 'Could not export your data.',
      });
    }
  };

  const handleImportClick = () => {
    importFileRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const importedData = JSON.parse(text);

        Object.keys(importedData).forEach(key => {
          const localStorageKey = `${key}_${user.username}`;
          localStorage.setItem(localStorageKey, JSON.stringify(importedData[key]));
        });
        
        toast({
          title: 'Import Successful',
          description: 'Your data has been restored from backup. The page will now reload.',
        });
        
        setTimeout(() => window.location.reload(), 2000);

      } catch (error) {
        console.error("Import failed:", error);
        toast({
          variant: 'destructive',
          title: 'Import Failed',
          description: 'The file is not a valid JSON backup file.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleDeleteData = () => {
    if (!user) return;

    try {
      USER_DATA_KEYS.forEach(key => {
        const localStorageKey = `${key}_${user.username}`;
        localStorage.removeItem(localStorageKey);
      });
      
      const users = JSON.parse(localStorage.getItem('users') || '{}');
      delete users[user.username];
      localStorage.setItem('users', JSON.stringify(users));

      toast({
        title: 'Data Deleted',
        description: 'All your account data has been removed. You will be logged out.',
      });

      setTimeout(() => {
        logout();
        router.push('/signup');
      }, 2000);

    } catch (error) {
      console.error("Deletion failed:", error);
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'Could not delete your data.',
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data Management</CardTitle>
        <CardDescription>Export a readable report or manage your JSON backup.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Button variant="outline" onClick={handleExport}>
          <Download className="mr-2" />
          Export Report (.txt)
        </Button>
        <Button variant="outline" onClick={handleImportClick}>
          <Upload className="mr-2" />
          Import Backup (.json)
        </Button>
        <input
          type="file"
          ref={importFileRef}
          className="hidden"
          accept=".json"
          onChange={handleFileChange}
        />
      </CardContent>
      <CardFooter className="flex-col items-start gap-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4">
         <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <h4 className="font-semibold text-destructive">Danger Zone</h4>
         </div>
         <p className="text-sm text-destructive/80">
            Permanently delete your account and all associated data from this browser. This action cannot be undone.
         </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="mr-2" /> Delete All Data
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete your account, including all expenses, goals, and settings. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteData}>
                Yes, delete my data
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}

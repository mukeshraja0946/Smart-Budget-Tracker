
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  UserCircle,
  PlusCircle,
  Menu,
  Repeat,
  Target,
  Award,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import AddExpenseDialog from './add-expense-dialog';
import { cn } from '@/lib/utils';
import { useExpenses } from '@/hooks/use-expenses';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/use-auth';
import { LogoFull } from '../icons/logo-full';

const NavContent = ({ onLinkClick }: { onLinkClick: () => void }) => {
  const pathname = usePathname();
  
  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/goals', label: 'Goals', icon: Target },
    { href: '/subscriptions', label: 'Subscriptions', icon: Repeat },
    { href: '/rewards', label: 'Rewards', icon: Award },
    { href: '/notes', label: 'Notes', icon: FileText },
    { href: '/profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-6 border-b">
        <LogoFull className="h-10 w-auto" />
      </div>
      <nav className="flex-1 space-y-2 p-4 mt-4">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
              pathname === item.href && 'bg-muted text-primary'
            )}
            onClick={onLinkClick}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}


export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { isDialogOpen, setIsDialogOpen, editingExpense, addOrUpdateExpense } = useExpenses();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) {
     return null;
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <NavContent onLinkClick={() => {}} />
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
              <NavContent 
                onLinkClick={() => setIsSheetOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <LogoFull className="h-8 w-auto" />
          </div>
        </header>
        <main className="flex-1 bg-background overflow-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="p-4 sm:p-6 lg:p-8"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
       <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 260, damping: 20 }}
      >
        <Button
          onClick={() => setIsDialogOpen(true)}
          size="icon"
          className="h-14 w-14 rounded-full shadow-lg"
          aria-label="Add Expense"
        >
          <PlusCircle className="h-6 w-6" />
        </Button>
      </motion.div>
      <AddExpenseDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        onSave={addOrUpdateExpense}
        expense={editingExpense} 
      />
    </div>
  );
}

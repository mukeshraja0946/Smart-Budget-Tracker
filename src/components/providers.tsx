'use client';

import { Toaster } from '@/components/ui/toaster';
import { CurrencyProvider } from '@/hooks/use-currency';
import { AccessibilityProvider } from '@/hooks/use-accessibility';
import { TaskStateProvider } from '@/hooks/use-task-state';
import { ExpenseProvider } from '@/hooks/use-expenses';
import { SalesProvider } from '@/hooks/use-sales';
import { AuthProvider } from '@/hooks/use-auth';
import MainLayout from '@/components/layout/main-layout';
import { usePathname } from 'next/navigation';

export function AppProviders({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const isSplashPage = pathname === '/';

    return (
        <AuthProvider>
            <TaskStateProvider>
                <AccessibilityProvider>
                    <CurrencyProvider>
                        <SalesProvider>
                            <ExpenseProvider>
                                {isAuthPage || isSplashPage ? (
                                    children
                                ) : (
                                    <MainLayout>
                                        {children}
                                    </MainLayout>
                                )}
                            </ExpenseProvider>
                        </SalesProvider>
                    </CurrencyProvider>
                </AccessibilityProvider>
            </TaskStateProvider>
        </AuthProvider>
    );
}


'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import SplashScreen from '@/components/layout/splash-screen';

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 2000); // Show initial splash for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isInitialLoading && !isLoading) {
      if (user) {
        // User is logged in, and post-login splash is handled by useAuth
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [isInitialLoading, isLoading, user, router]);

  return <SplashScreen message={isInitialLoading ? "Welcome!" : "Loading..."} />;
}

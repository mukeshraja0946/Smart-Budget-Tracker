

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';


export default function WelcomeHeader() {
  const { user } = useAuth();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const getGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) return 'Good morning';
      if (hour < 18) return 'Good afternoon';
      return 'Good evening';
    };
    setGreeting(getGreeting());
  }, []);

  const displayName = user?.username || '';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">
          {greeting}{displayName && `, ${displayName}`}!
        </h1>
        <p className="text-muted-foreground">Here’s your financial overview for today.</p>
      </div>
    </div>
  );
}

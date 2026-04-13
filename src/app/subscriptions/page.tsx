

'use client';

import { useEffect, useState } from 'react';
import ManageSubscriptions from '@/components/settings/manage-subscriptions';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useIsClient } from '@/hooks/use-is-client';


export default function SubscriptionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isClient = useIsClient();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
    }
  }, [user, router]);

  if (!isClient || !user) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground">Manage your recurring subscriptions to stay on top of your finances.</p>
      </div>
      <ManageSubscriptions />
    </div>
  );
}

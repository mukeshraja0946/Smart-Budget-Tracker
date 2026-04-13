
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfitRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null; // Or a loading spinner
}

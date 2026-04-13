
'use client';

import { useState, useEffect } from 'react';

/**
 * A hook that returns true only when the component has mounted on the client.
 * This is useful to prevent server-side rendering of components that
 * rely on client-side APIs like `window` or `localStorage`.
 * @returns {boolean} `true` if the component is mounted on the client, otherwise `false`.
 */
export function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}

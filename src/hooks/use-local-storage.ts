

'use client';

import { useState, Dispatch, SetStateAction, useEffect, useCallback } from 'react';
import { defaultDatabase, type LocalDatabase } from '@/lib/local-database';

const isClient = typeof window !== 'undefined';

/**
 * A type-safe wrapper for the browser's localStorage.
 * It now uses a centralized default database for initial values.
 * 
 * @param key The key for the localStorage item, must be a key of LocalDatabase.
 * @returns A stateful value, and a function to update it.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue?: T
): [T, Dispatch<SetStateAction<T>>] {
  
  const readValue = useCallback((): T => {
    if (!isClient) {
      return initialValue as T;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : (initialValue as T);
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue as T;
    }
  }, [initialValue, key]);

  const [storedValue, setStoredValue] = useState<T>(readValue);

  const setValue: Dispatch<SetStateAction<T>> = (value) => {
    if (!isClient) {
      console.warn(`Tried setting localStorage key “${key}” even though the component is not mounted on client`);
      return;
    }
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  };
  
  useEffect(() => {
    setStoredValue(readValue());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [storedValue, setValue];
}

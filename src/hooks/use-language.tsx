
'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from './use-local-storage';

export const LANGUAGES = {
    'en': { name: 'English' },
} as const;

type LanguageContextType = {
  language: keyof typeof LANGUAGES;
  setLanguage: (language: keyof typeof LANGUAGES) => void;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useLocalStorage<keyof typeof LANGUAGES>('language', 'en');
  
  const value = useMemo(() => ({
    language,
    setLanguage,
  }), [language, setLanguage]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

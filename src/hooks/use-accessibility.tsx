
'use client';

import { createContext, useContext, useMemo, type ReactNode, useEffect } from 'react';
import { useLocalStorage } from './use-local-storage';
import { useAuth } from './use-auth';

export const COLOR_THEMES = {
    'default': { name: 'Normal Vision' },
    'rg-blind': { name: 'Red-Green Deficiency' },
    'by-blind': { name: 'Blue-Yellow Deficiency' },
} as const;

type AccessibilityContextType = {
  usePatterns: boolean;
  setUsePatterns: (usePatterns: boolean) => void;
  colorTheme: keyof typeof COLOR_THEMES;
  setColorTheme: (theme: keyof typeof COLOR_THEMES) => void;
};

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [usePatterns, setUsePatterns] = useLocalStorage(`usePatterns_${user?.username}`, false);
  const [colorTheme, setColorTheme] = useLocalStorage(`colorTheme_${user?.username}`, 'default');
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-color-theme', colorTheme);
  }, [colorTheme]);

  const value = useMemo(() => ({
    usePatterns,
    setUsePatterns,
    colorTheme,
    setColorTheme,
  }), [usePatterns, setUsePatterns, colorTheme, setColorTheme]);

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};


'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from './use-local-storage';
import { useAuth } from './use-auth';

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "CNY", "AUD", "CAD", "AED", "SGD"];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  "USD": "$",
  "EUR": "€",
  "GBP": "£",
  "INR": "₹",
  "JPY": "¥",
  "CNY": "¥",
  "AUD": "$",
  "CAD": "$",
  "AED": "د.إ",
  "SGD": "$"
};


type CurrencyContextType = {
  currency: string;
  setCurrency: (currency: string) => void;
  conversionRates: Record<string, number>;
  setConversionRates: (rates: Record<string, number>) => void;
  convert: (amount: number, from?: string, to?: string) => number;
  unconvert: (amount: number) => number;
  formatCurrency: (amount: number) => string;
  symbol: string;
};

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [currency, setCurrency] = useLocalStorage(`currency_${user?.username}`, 'INR');
  const [conversionRates, setConversionRates] = useLocalStorage(`conversionRates_${user?.username}`, {
    "USD": 1, "EUR": 0.93, "GBP": 0.79, "INR": 83.45, "JPY": 157.30, 
    "CNY": 7.25, "AUD": 1.52, "CAD": 1.37, "AED": 3.67, "SGD": 1.35
  });

  const symbol = useMemo(() => CURRENCY_SYMBOLS[currency] || '$', [currency]);

  const convert = (amount: number, from: string = 'USD', to: string = currency) => {
    if (!conversionRates) return amount;
    const fromRate = conversionRates[from] || 1;
    const toRate = conversionRates[to] || 1;
    
    if (fromRate === 0) return 0;

    // Convert the initial amount to USD first, then to the target currency.
    const amountInUSD = amount / fromRate;
    return amountInUSD * toRate;
  };

  const unconvert = (amount: number) => {
    // Converts an amount from the current currency back to USD
    if (!conversionRates || !conversionRates[currency]) {
      return amount;
    }
    return amount / conversionRates[currency];
  };

  const formatCurrency = (amount: number) => {
    return `${symbol}${amount.toFixed(2)}`;
  };
  
  const value = {
    currency,
    setCurrency,
    conversionRates,
    setConversionRates,
    convert,
    unconvert,
    formatCurrency,
    symbol,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

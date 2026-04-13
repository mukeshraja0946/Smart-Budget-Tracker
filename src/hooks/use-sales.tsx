

'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { useLocalStorage } from './use-local-storage';
import type { Sale } from '@/lib/types';
import { useAuth } from './use-auth';

type SalesContextType = {
  sales: Sale[];
  setSales: (value: Sale[] | ((val: Sale[]) => Sale[])) => void;
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  editingSale: Sale | null;
  addOrUpdateSale: (newSale: Omit<Sale, 'id' | 'profit'>, id?: string) => void;
  deleteSale: (id: string) => void;
  handleAdd: () => void;
  handleEdit: (sale: Sale) => void;
};

const SalesContext = createContext<SalesContextType | null>(null);

export function SalesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [sales, setSales] = useLocalStorage<Sale[]>(`sales_${user?.username}`, []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);

  const handleAdd = () => {
    setEditingSale(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (sale: Sale) => {
    setEditingSale(sale);
    setIsDialogOpen(true);
  };

  const addOrUpdateSale = (newSale: Omit<Sale, 'id' | 'profit'>, id?: string) => {
    const profit = newSale.revenue - newSale.cost;
    const saleWithProfit = { ...newSale, profit };
    
    if (id) {
      // Update
      const updatedSales = (sales || []).map(s => (s.id === id ? { ...s, ...saleWithProfit, id } : s));
      setSales(updatedSales);
    } else {
      // Add
      const saleToAdd = { ...saleWithProfit, id: crypto.randomUUID() };
      setSales(prev => [saleToAdd, ...(prev || [])]);
    }
  };

  const deleteSale = (id: string) => {
    setSales(prev => (prev || []).filter(s => s.id !== id));
  };
  
  const value = {
    sales: sales || [],
    setSales,
    isDialogOpen,
    setIsDialogOpen,
    editingSale,
    addOrUpdateSale,
    deleteSale,
    handleAdd,
    handleEdit,
  };

  return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
}

export const useSales = (): SalesContextType => {
  const context = useContext(SalesContext);
  if (!context) {
    throw new Error('useSales must be used within a SalesProvider');
  }
  return context;
};

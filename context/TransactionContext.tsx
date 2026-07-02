import React, { createContext, useContext } from "react";
import { API_BASE_URL } from "../lib/api";
import { useAuth } from "./AuthContext";

export interface Transaction {
  id: string;
  userId: number;
  action: string;
  description: string;
  timestamp: string;
  details: Record<string, any>;
}

interface TransactionContextType {
  transactions: Transaction[];
  logTransaction: (action: string, description: string, details?: Record<string, any>) => Promise<void>;
  clearTransactions: () => void;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const { user, token } = useAuth();

  const logTransaction = async (action: string, description: string, details: Record<string, any> = {}) => {
    if (!user || !token) return;

    const transaction: Transaction = {
      id: Date.now().toString(),
      userId: user.id,
      action,
      description,
      timestamp: new Date().toISOString(),
      details,
    };

    setTransactions((prev) => [transaction, ...prev]);

    try {
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(transaction),
      });

      if (!response.ok) {
        console.error("Failed to log transaction to server");
      }
    } catch (error) {
      console.error("Transaction logging error:", error);
    }
  };

  const clearTransactions = () => {
    setTransactions([]);
  };

  return (
    <TransactionContext.Provider value={{ transactions, logTransaction, clearTransactions }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransaction() {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error("useTransaction must be used within TransactionProvider");
  }
  return context;
}

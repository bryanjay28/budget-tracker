import { useState, useEffect } from 'react';
import { transactionStorage } from '../utils/storage';

/**
 * Custom hook for managing transactions
 */
export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = () => {
    setLoading(true);
    const data = transactionStorage.getAll();
    // Sort by date descending (newest first)
    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(data);
    setLoading(false);
  };

  const addTransaction = (transaction) => {
    const newTransaction = transactionStorage.add(transaction);
    setTransactions(prev => [newTransaction, ...prev]);
    return newTransaction;
  };

  const updateTransaction = (id, updates) => {
    const updated = transactionStorage.update(id, updates);
    if (updated) {
      setTransactions(prev => prev.map(t => t.id === id ? updated : t));
    }
    return updated;
  };

  const deleteTransaction = (id) => {
    transactionStorage.delete(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const getByMonth = (year, month) => {
    return transactionStorage.getByMonth(year, month);
  };

  const getByCategory = (category) => {
    return transactionStorage.getByCategory(category);
  };

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getByMonth,
    getByCategory,
    refresh: loadTransactions,
  };
};

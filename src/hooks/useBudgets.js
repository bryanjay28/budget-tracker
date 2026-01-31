import { useState, useEffect } from 'react';
import { budgetStorage } from '../utils/storage';

/**
 * Custom hook for managing budgets
 */
export const useBudgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = () => {
    setLoading(true);
    const data = budgetStorage.getAll();
    setBudgets(data);
    setLoading(false);
  };

  const addBudget = (budget) => {
    const newBudget = budgetStorage.add(budget);
    setBudgets(prev => [...prev, newBudget]);
    return newBudget;
  };

  const updateBudget = (id, updates) => {
    const updated = budgetStorage.update(id, updates);
    if (updated) {
      setBudgets(prev => prev.map(b => b.id === id ? updated : b));
    }
    return updated;
  };

  const deleteBudget = (id) => {
    budgetStorage.delete(id);
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  return {
    budgets,
    loading,
    addBudget,
    updateBudget,
    deleteBudget,
    refresh: loadBudgets,
  };
};

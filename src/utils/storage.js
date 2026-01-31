/**
 * LocalStorage utility functions for budget tracker
 * Designed to be easily replaceable with Firebase in the future
 */

const STORAGE_KEYS = {
  BUDGETS: 'budget_tracker_budgets',
  BUDGET_TEMPLATES: 'budget_tracker_budget_templates',
  RECURRING_ITEMS: 'budget_tracker_recurring_items',
  TRANSACTIONS: 'budget_tracker_transactions',
};

// Generic storage operations
export const storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading from localStorage: ${key}`, error);
      return null;
    }
  },
  
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage: ${key}`, error);
      return false;
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing from localStorage: ${key}`, error);
      return false;
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage', error);
      return false;
    }
  }
};

// Budget Template operations (new structure)
export const budgetTemplateStorage = {
  getAll: () => storage.get(STORAGE_KEYS.BUDGET_TEMPLATES) || [],
  
  save: (templates) => storage.set(STORAGE_KEYS.BUDGET_TEMPLATES, templates),
  
  add: (template) => {
    const templates = budgetTemplateStorage.getAll();
    const newTemplate = {
      ...template,
      id: template.id || `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      items: template.items || [],
    };
    templates.push(newTemplate);
    budgetTemplateStorage.save(templates);
    return newTemplate;
  },
  
  update: (id, updates) => {
    const templates = budgetTemplateStorage.getAll();
    const index = templates.findIndex(t => t.id === id);
    if (index !== -1) {
      templates[index] = { ...templates[index], ...updates, updatedAt: new Date().toISOString() };
      budgetTemplateStorage.save(templates);
      return templates[index];
    }
    return null;
  },
  
  delete: (id) => {
    const templates = budgetTemplateStorage.getAll();
    const filtered = templates.filter(t => t.id !== id);
    budgetTemplateStorage.save(filtered);
    return true;
  },
  
  // Add item to a template
  addItem: (templateId, item) => {
    const templates = budgetTemplateStorage.getAll();
    const template = templates.find(t => t.id === templateId);
    if (template) {
      const newItem = {
        ...item,
        id: item.id || `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };
      template.items = template.items || [];
      template.items.push(newItem);
      template.updatedAt = new Date().toISOString();
      budgetTemplateStorage.save(templates);
      return newItem;
    }
    return null;
  },
  
  // Update item in a template
  updateItem: (templateId, itemId, updates) => {
    const templates = budgetTemplateStorage.getAll();
    const template = templates.find(t => t.id === templateId);
    if (template && template.items) {
      const itemIndex = template.items.findIndex(i => i.id === itemId);
      if (itemIndex !== -1) {
        template.items[itemIndex] = { ...template.items[itemIndex], ...updates };
        template.updatedAt = new Date().toISOString();
        budgetTemplateStorage.save(templates);
        return template.items[itemIndex];
      }
    }
    return null;
  },
  
  // Delete item from a template
  deleteItem: (templateId, itemId) => {
    const templates = budgetTemplateStorage.getAll();
    const template = templates.find(t => t.id === templateId);
    if (template && template.items) {
      template.items = template.items.filter(i => i.id !== itemId);
      template.updatedAt = new Date().toISOString();
      budgetTemplateStorage.save(templates);
      return true;
    }
    return false;
  },
};

// Legacy Budget operations (kept for backward compatibility)
export const budgetStorage = {
  getAll: () => storage.get(STORAGE_KEYS.BUDGETS) || [],
  
  save: (budgets) => storage.set(STORAGE_KEYS.BUDGETS, budgets),
  
  add: (budget) => {
    const budgets = budgetStorage.getAll();
    const newBudget = {
      ...budget,
      id: budget.id || `budget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    budgets.push(newBudget);
    budgetStorage.save(budgets);
    return newBudget;
  },
  
  update: (id, updates) => {
    const budgets = budgetStorage.getAll();
    const index = budgets.findIndex(b => b.id === id);
    if (index !== -1) {
      budgets[index] = { ...budgets[index], ...updates, updatedAt: new Date().toISOString() };
      budgetStorage.save(budgets);
      return budgets[index];
    }
    return null;
  },
  
  delete: (id) => {
    const budgets = budgetStorage.getAll();
    const filtered = budgets.filter(b => b.id !== id);
    budgetStorage.save(filtered);
    return true;
  },
};

// Recurring items operations
export const recurringItemStorage = {
  getAll: () => storage.get(STORAGE_KEYS.RECURRING_ITEMS) || [],
  
  save: (items) => storage.set(STORAGE_KEYS.RECURRING_ITEMS, items),
  
  add: (item) => {
    const items = recurringItemStorage.getAll();
    const newItem = {
      ...item,
      id: item.id || `recurring_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    items.push(newItem);
    recurringItemStorage.save(items);
    return newItem;
  },
  
  update: (id, updates) => {
    const items = recurringItemStorage.getAll();
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
      recurringItemStorage.save(items);
      return items[index];
    }
    return null;
  },
  
  delete: (id) => {
    const items = recurringItemStorage.getAll();
    const filtered = items.filter(i => i.id !== id);
    recurringItemStorage.save(filtered);
    return true;
  },
};

// Transaction operations
export const transactionStorage = {
  getAll: () => storage.get(STORAGE_KEYS.TRANSACTIONS) || [],
  
  save: (transactions) => storage.set(STORAGE_KEYS.TRANSACTIONS, transactions),
  
  add: (transaction) => {
    const transactions = transactionStorage.getAll();
    const newTransaction = {
      ...transaction,
      id: transaction.id || `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    transactions.push(newTransaction);
    transactionStorage.save(transactions);
    return newTransaction;
  },
  
  update: (id, updates) => {
    const transactions = transactionStorage.getAll();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      transactions[index] = { ...transactions[index], ...updates, updatedAt: new Date().toISOString() };
      transactionStorage.save(transactions);
      return transactions[index];
    }
    return null;
  },
  
  delete: (id) => {
    const transactions = transactionStorage.getAll();
    const filtered = transactions.filter(t => t.id !== id);
    transactionStorage.save(filtered);
    return true;
  },
  
  // Get transactions for a specific month
  getByMonth: (year, month) => {
    const transactions = transactionStorage.getAll();
    return transactions.filter(t => {
      const date = new Date(t.date);
      return date.getFullYear() === year && date.getMonth() === month;
    });
  },
  
  // Get transactions by category
  getByCategory: (category) => {
    const transactions = transactionStorage.getAll();
    return transactions.filter(t => t.category === category);
  },
};

export default { storage, budgetStorage, budgetTemplateStorage, recurringItemStorage, transactionStorage };

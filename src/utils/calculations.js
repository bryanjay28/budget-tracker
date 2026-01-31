/**
 * Utility functions for budget calculations
 */

/**
 * Check if a budget template is active for a given date
 */
export const isTemplateActiveForDate = (template, targetDate) => {
  const target = new Date(targetDate);
  const start = template.startDate ? new Date(template.startDate) : null;
  const end = template.endDate ? new Date(template.endDate) : null;
  
  // If no start date, template is always active
  if (!start) return true;
  
  // Check if target is after or equal to start
  const afterStart = target >= start;
  
  // Check if target is before end (or no end date means ongoing)
  const beforeEnd = !end || target <= end;
  
  return afterStart && beforeEnd;
};

/**
 * Get active template for a specific month/year
 */
export const getActiveTemplate = (templates, year, month) => {
  // Use the first day of the target month for comparison
  const targetDate = new Date(year, month, 1);
  
  return templates.find(template => isTemplateActiveForDate(template, targetDate));
};

/**
 * Check if a budget is active for a given date (legacy)
 */
export const isBudgetActiveForDate = (budget, targetDate) => {
  const target = new Date(targetDate);
  const start = budget.startDate ? new Date(budget.startDate) : null;
  const end = budget.endDate ? new Date(budget.endDate) : null;
  
  // If no start date, budget is always active (legacy budgets)
  if (!start) return true;
  
  // Check if target is after or equal to start
  const afterStart = target >= start;
  
  // Check if target is before end (or no end date means ongoing)
  const beforeEnd = !end || target <= end;
  
  return afterStart && beforeEnd;
};

/**
 * Get active budgets for a specific month/year (legacy)
 */
export const getActiveBudgets = (budgets, year, month) => {
  // Use the first day of the target month for comparison
  const targetDate = new Date(year, month, 1);
  
  return budgets.filter(budget => isBudgetActiveForDate(budget, targetDate));
};

/**
 * Format currency with proper symbol and decimals
 */
export const formatCurrency = (amount, currency = 'USD') => {
  const symbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'C$',
    AUD: 'A$',
    JPY: '¥',
  };
  
  const symbol = symbols[currency] || '$';
  const formatted = Math.abs(amount).toFixed(2);
  return `${amount < 0 ? '-' : ''}${symbol}${formatted}`;
};

/**
 * Calculate total spending by category for a given month
 */
export const calculateCategorySpending = (transactions, category, year, month) => {
  return transactions
    .filter(t => {
      const date = new Date(t.date);
      return (
        t.category === category &&
        date.getFullYear() === year &&
        date.getMonth() === month
      );
    })
    .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
};

/**
 * Calculate total spending for a month
 */
export const calculateMonthlySpending = (transactions, year, month) => {
  return transactions
    .filter(t => {
      const date = new Date(t.date);
      return date.getFullYear() === year && date.getMonth() === month;
    })
    .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
};

/**
 * Calculate total budget for a month from template
 */
export const calculateTotalBudgetFromTemplate = (template, frequency = 'monthly') => {
  if (!template || !template.items) {
    return 0;
  }
  
  return template.items
    .filter(item => item.frequency === frequency)
    .reduce((sum, item) => sum + (item.plannedAmount || 0), 0);
};

/**
 * Calculate total budget for a month (legacy)
 */
export const calculateTotalBudget = (budgets, frequency = 'monthly', year = null, month = null) => {
  let filteredBudgets = budgets.filter(b => b.frequency === frequency);
  
  // If year and month provided, filter by active budgets for that period
  if (year !== null && month !== null) {
    filteredBudgets = getActiveBudgets(filteredBudgets, year, month);
  }
  
  return filteredBudgets.reduce((sum, b) => sum + (b.plannedAmount || 0), 0);
};

/**
 * Calculate budget vs actual for each category using templates
 */
export const calculateBudgetComparisonFromTemplate = (template, transactions, year, month) => {
  const comparison = {};
  
  if (!template || !template.items) {
    return comparison;
  }
  
  template.items.forEach(item => {
    const spent = calculateCategorySpending(transactions, item.category, year, month);
    const budgeted = item.plannedAmount || 0;
    const remaining = budgeted - spent;
    const percentUsed = budgeted > 0 ? (spent / budgeted) * 100 : 0;
    
    if (!comparison[item.category]) {
      comparison[item.category] = {
        category: item.category,
        budgeted: 0,
        spent: 0,
        remaining: 0,
        percentUsed: 0,
        subcategories: {},
      };
    }
    
    comparison[item.category].budgeted += budgeted;
    comparison[item.category].spent += spent;
    comparison[item.category].remaining += remaining;
    comparison[item.category].percentUsed = 
      (comparison[item.category].spent / comparison[item.category].budgeted) * 100;
    
    // Track subcategory
    if (item.subCategory) {
      const subSpent = transactions
        .filter(t => {
          const date = new Date(t.date);
          return (
            t.category === item.category &&
            t.subCategory === item.subCategory &&
            date.getFullYear() === year &&
            date.getMonth() === month
          );
        })
        .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
      
      comparison[item.category].subcategories[item.subCategory] = {
        budgeted,
        spent: subSpent,
        remaining: budgeted - subSpent,
      };
    }
  });
  
  return comparison;
};

/**
 * Calculate budget vs actual for each category (legacy)
 */
export const calculateBudgetComparison = (budgets, transactions, year, month) => {
  const comparison = {};
  
  // Only use budgets that are active for the selected month
  const activeBudgets = getActiveBudgets(budgets, year, month);
  
  activeBudgets.forEach(budget => {
    const spent = calculateCategorySpending(transactions, budget.category, year, month);
    const budgeted = budget.plannedAmount || 0;
    const remaining = budgeted - spent;
    const percentUsed = budgeted > 0 ? (spent / budgeted) * 100 : 0;
    
    if (!comparison[budget.category]) {
      comparison[budget.category] = {
        category: budget.category,
        budgeted: 0,
        spent: 0,
        remaining: 0,
        percentUsed: 0,
        subcategories: {},
      };
    }
    
    comparison[budget.category].budgeted += budgeted;
    comparison[budget.category].spent += spent;
    comparison[budget.category].remaining += remaining;
    comparison[budget.category].percentUsed = 
      (comparison[budget.category].spent / comparison[budget.category].budgeted) * 100;
    
    // Track subcategory
    if (budget.subCategory) {
      const subSpent = transactions
        .filter(t => {
          const date = new Date(t.date);
          return (
            t.category === budget.category &&
            t.subCategory === budget.subCategory &&
            date.getFullYear() === year &&
            date.getMonth() === month
          );
        })
        .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
      
      comparison[budget.category].subcategories[budget.subCategory] = {
        budgeted,
        spent: subSpent,
        remaining: budgeted - subSpent,
      };
    }
  });
  
  return comparison;
};

/**
 * Get the current month and year
 */
export const getCurrentMonthYear = () => {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth(),
    monthName: now.toLocaleString('default', { month: 'long' }),
  };
};

/**
 * Format date for display
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get month name from month number (0-11)
 */
export const getMonthName = (month) => {
  const date = new Date(2000, month, 1);
  return date.toLocaleString('default', { month: 'long' });
};

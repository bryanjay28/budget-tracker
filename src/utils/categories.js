/**
 * Default categories and subcategories for budget tracking
 */

export const CATEGORIES = {
  HOUSING: {
    name: 'Housing',
    subcategories: ['Rent/Mortgage', 'Property Tax', 'Insurance', 'Maintenance', 'Utilities', 'Internet/Cable'],
  },
  TRANSPORTATION: {
    name: 'Transportation',
    subcategories: ['Car Payment', 'Gas', 'Insurance', 'Maintenance', 'Public Transit', 'Parking'],
  },
  FOOD: {
    name: 'Food',
    subcategories: ['Groceries', 'Restaurants', 'Coffee/Snacks', 'Delivery'],
  },
  UTILITIES: {
    name: 'Utilities',
    subcategories: ['Electric', 'Gas', 'Water', 'Trash', 'Phone', 'Internet'],
  },
  HEALTHCARE: {
    name: 'Healthcare',
    subcategories: ['Insurance', 'Doctor', 'Dentist', 'Pharmacy', 'Gym/Fitness'],
  },
  PERSONAL: {
    name: 'Personal',
    subcategories: ['Clothing', 'Haircut', 'Entertainment', 'Hobbies', 'Subscriptions'],
  },
  DEBT: {
    name: 'Debt',
    subcategories: ['Credit Card', 'Student Loan', 'Personal Loan', 'Other'],
  },
  SAVINGS: {
    name: 'Savings',
    subcategories: ['Emergency Fund', 'Retirement', 'Investment', 'Other Savings'],
  },
  INCOME: {
    name: 'Income',
    subcategories: ['Salary', 'Freelance', 'Investment', 'Other'],
  },
  OTHER: {
    name: 'Other',
    subcategories: ['Miscellaneous'],
  },
};

export const getCategoryNames = () => {
  return Object.keys(CATEGORIES).map(key => CATEGORIES[key].name);
};

export const getSubcategories = (categoryName) => {
  const category = Object.values(CATEGORIES).find(cat => cat.name === categoryName);
  return category ? category.subcategories : [];
};

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Transportation',
  'Food',
  'Utilities',
  'Healthcare',
  'Personal',
  'Debt',
  'Savings',
  'Other',
];

export const INCOME_CATEGORIES = ['Income'];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'];

export const FREQUENCIES = ['weekly', 'bi-weekly', 'monthly', 'quarterly', 'yearly', 'one-time'];

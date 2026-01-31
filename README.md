# Budget Tracker App

A simple, beautiful personal budget tracker app built with React and Tailwind CSS to replace spreadsheet-based budget tracking.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in your browser to view the app.

## ✨ Features

### 1. **Budget Setup Page** 
   - Create and manage budget categories and subcategories
   - Set planned amounts for monthly, weekly, yearly, or one-time expenses
   - Support for multiple currencies (USD, EUR, GBP, CAD, AUD, JPY)
   - Edit and delete budget items
   - View total monthly budget at a glance

### 2. **Expense Tracker Page**
   - Quick expense entry with minimal friction
   - Track date, description, category, subcategory, amount, and payment method
   - Search and filter transactions by category
   - View this month's statistics (total spent, transaction count, average)
   - Edit and delete transactions
   - Detailed transaction history with notes

### 3. **Dashboard/Summary Page**
   - Visual overview of budget vs. actual spending
   - Month/year selector to view historical data
   - Category-by-category breakdown with progress bars
   - Color-coded alerts (green = on track, orange = 80%+, red = over budget)
   - Recent transactions list
   - Real-time calculations of remaining budget

## 🏗️ Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM v6
- **Data Storage**: localStorage (easily upgradeable to Firebase)
- **State Management**: Custom React hooks

## 📁 Project Structure

```
budget-tracker/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   ├── Select.jsx
│   │   ├── Modal.jsx
│   │   └── Navigation.jsx
│   ├── pages/           # Main page components
│   │   ├── Dashboard.jsx
│   │   ├── BudgetSetup.jsx
│   │   └── ExpenseTracker.jsx
│   ├── hooks/           # Custom React hooks
│   │   ├── useBudgets.js
│   │   └── useTransactions.js
│   ├── utils/           # Helper functions
│   │   ├── storage.js          # localStorage abstraction
│   │   ├── calculations.js     # Budget calculations
│   │   └── categories.js       # Category definitions
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🎯 Design Decisions

### Data Storage Architecture
The app uses a layered storage architecture that makes it easy to migrate from localStorage to Firebase:

- **Storage Layer** (`utils/storage.js`): Provides CRUD operations for all data types
- **Custom Hooks**: Abstract storage operations and provide React state management
- **Components**: Use hooks without knowing about storage implementation

To migrate to Firebase, you only need to update the storage utility functions!

## 📊 Objective

## 🎨 UI/UX Highlights

- **Modern, Clean Design**: Built with Tailwind CSS for a professional look
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Color-Coded Feedback**: Visual indicators for budget health
- **Smooth Interactions**: Transitions and hover effects for better UX
- **Modal Dialogs**: Clean forms for adding/editing data
- **Real-time Updates**: Instant feedback on all actions

## 🔮 Future Enhancements

- [ ] Firebase integration for cloud storage and multi-device sync
- [ ] Export data to CSV/PDF
- [ ] Recurring transaction automation
- [ ] Budget forecasting and trends
- [ ] Receipt photo uploads
- [ ] Multi-currency conversion with live rates
- [ ] Spending insights and recommendations
- [ ] Mobile app (React Native)

## 💾 Original Requirements

**Data Model Ideas**

To robustly handle recurring purchases, complex transactions (including multi-currency or split expenses), and manage long-term commitments like mortgages or loan payments, consider a data model structured as follows:

- **Budgets**
  ```js
  budgets: [{
    id,
    category,         // e.g., "Housing", "Food"
    subCategory,      // e.g., "Mortgage", "Groceries"
    plannedAmount,    // Numeric
    currency,         // e.g., "USD", "EUR"
    frequency,        // "monthly", "weekly", "yearly", etc.
    startDate,        // When the budget becomes active
    endDate,          // Optional, for temporary budgets
    notes             // Optional remarks
  }]
  ```

- **Recurring Items**
  ```js
  recurringItems: [{
    id,
    type,             // "expense" | "income"
    description,
    category,
    subCategory,
    amount,
    currency,
    frequency,        // E.g., "monthly", "quarterly"
    nextDueDate,
    endDate,          // For when the recurring item ends
    account,          // Optional: specify bank/card/asset
    relatedTo,        // Optional: link to things like mortgage/budget ids
    notes
  }]
  ```

- **Transactions/Expenses**
  ```js
  transactions: [{
    id,
    date,
    description,
    category,
    subCategory,
    amountLocal,     // Amount in original currency
    currency,
    amountUSD,       // Normalized (for reporting)
    linkedRecurringId, // Optional, if generated from a recurring pattern
    splits: [        // Optional: for splitting across categories/currencies/people
      { amount, currency, category, subCategory }
    ],
    paymentMethod,   // Optional: e.g., "credit card", "bank", "cash"
    notes
  }]
  ```


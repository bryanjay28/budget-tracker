import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import BudgetSetup from './pages/BudgetSetup';
import ExpenseTracker from './pages/ExpenseTracker';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Navigation />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/budget-setup" element={<BudgetSetup />} />
            <Route path="/expenses" element={<ExpenseTracker />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

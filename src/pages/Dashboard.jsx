import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import Card from '../components/Card';
import { useBudgetTemplates } from '../hooks/useBudgetTemplates';
import { useTransactions } from '../hooks/useTransactions';
import {
  formatCurrency,
  calculateBudgetComparisonFromTemplate,
  calculateTotalBudgetFromTemplate,
  calculateMonthlySpending,
  getCurrentMonthYear,
  getMonthName,
  getActiveTemplate,
} from '../utils/calculations';

const Dashboard = () => {
  const { templates, loading: templatesLoading } = useBudgetTemplates();
  const { transactions, loading: transactionsLoading } = useTransactions();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const loading = templatesLoading || transactionsLoading;

  // Get active template for selected month
  const activeTemplate = getActiveTemplate(templates, selectedYear, selectedMonth);

  // Calculate summary data for selected month
  const totalBudget = activeTemplate ? calculateTotalBudgetFromTemplate(activeTemplate, 'monthly') : 0;
  const totalSpent = calculateMonthlySpending(transactions, selectedYear, selectedMonth);
  const remaining = totalBudget - totalSpent;
  const percentUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Get category-level comparison
  const categoryComparison = activeTemplate 
    ? calculateBudgetComparisonFromTemplate(activeTemplate, transactions, selectedYear, selectedMonth)
    : {};
  
  // Add categories that have spending but no budget
  const selectedMonthTransactions = transactions.filter(t => {
    const date = new Date(t.date);
    return date.getFullYear() === selectedYear && date.getMonth() === selectedMonth && t.category !== 'Income';
  });
  
  // Get all unique categories from transactions
  const categoriesWithSpending = [...new Set(selectedMonthTransactions.map(t => t.category))];
  
  // Add missing categories (those with spending but no budget)
  categoriesWithSpending.forEach(category => {
    if (!categoryComparison[category]) {
      const spent = selectedMonthTransactions
        .filter(t => t.category === category)
        .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
      
      categoryComparison[category] = {
        category,
        budgeted: 0,
        spent,
        remaining: -spent,
        percentUsed: spent > 0 ? Infinity : 0,
        subcategories: {},
      };
    }
  });
  
  const categoryData = Object.values(categoryComparison).sort((a, b) => b.spent - a.spent);

  // Generate month/year options
  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: getMonthName(i),
  }));

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // Get recent transactions for the selected month
  const recentTransactions = transactions
    .filter(t => {
      const date = new Date(t.date);
      return date.getFullYear() === selectedYear && date.getMonth() === selectedMonth;
    })
    .slice(0, 10);

  // Calculate data for charts (last 12 months)
  const getMonthlyData = () => {
    const monthlyData = [];
    const now = new Date();
    
    // Generate last 12 months
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth();
      const year = date.getFullYear();
      const monthLabel = getMonthName(month).substring(0, 3) + ' ' + year.toString().substring(2);
      
      // Calculate income and expenses for this month
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === month && tDate.getFullYear() === year;
      });
      
      const income = monthTransactions
        .filter(t => t.category === 'Income')
        .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
      
      const expenses = monthTransactions
        .filter(t => t.category !== 'Income')
        .reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
      
      const net = income - expenses;
      
      monthlyData.push({
        month: monthLabel,
        income: Math.round(income),
        expenses: Math.round(expenses),
        net: Math.round(net),
      });
    }
    
    return monthlyData;
  };

  const chartData = getMonthlyData();

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Budget Dashboard</h1>
        <p className="text-gray-600">Track your spending and stay on budget</p>
        {activeTemplate && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-sm">
            <span className="text-blue-700">
              📋 Using budget: <strong>{activeTemplate.name || 'Unnamed Budget'}</strong>
            </span>
          </div>
        )}
        {!activeTemplate && !loading && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-yellow-50 border border-yellow-200 rounded-full text-sm">
            <span className="text-yellow-700">
              ⚠️ No active budget for this period. Go to Budget Setup to create one.
            </span>
          </div>
        )}
      </div>

      {/* Month/Year Selector */}
      <div className="mb-6 flex gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Total Budget</p>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(totalBudget)}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Total Spent</p>
                <p className="text-3xl font-bold text-orange-600">{formatCurrency(totalSpent)}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Remaining</p>
                <p className={`text-3xl font-bold ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(remaining)}
                </p>
              </div>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Income Chart */}
            <Card title="📈 Income Trend (Last 12 Months)">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="income" 
                    stroke="#10b981" 
                    fill="url(#colorIncome)"
                    strokeWidth={2}
                    name="Income"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            {/* Expenses Chart */}
            <Card title="📉 Expenses Trend (Last 12 Months)">
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="#ef4444" 
                    fill="url(#colorExpenses)"
                    strokeWidth={2}
                    name="Expenses"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Net Earnings Chart */}
          <Card className="mb-8" title="💰 Net Earnings (Income - Expenses)">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar 
                  dataKey="net" 
                  fill="#3b82f6"
                  name="Net Earnings"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Overall Progress Bar */}
          <Card className="mb-8" title="Overall Budget Progress">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-semibold">{percentUsed.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    percentUsed > 100 ? 'bg-red-500' : percentUsed > 80 ? 'bg-orange-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                ></div>
              </div>
              {percentUsed > 100 && (
                <p className="text-sm text-red-600 font-medium">
                  ⚠️ Over budget by {formatCurrency(Math.abs(remaining))}
                </p>
              )}
            </div>
          </Card>

          {/* Category Breakdown */}
          <Card className="mb-8" title="Budget by Category">
            {categoryData.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No budget categories set up yet.</p>
                <p className="text-sm text-gray-400 mt-2">Go to Budget Setup to create your budget.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {categoryData.map((category) => {
                  const isUnbudgeted = category.budgeted === 0 && category.spent > 0;
                  
                  return (
                    <div key={category.category} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-800">{category.category}</h4>
                          {isUnbudgeted && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              No Budget
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            {formatCurrency(category.spent)} / {formatCurrency(category.budgeted)}
                          </p>
                          {isUnbudgeted ? (
                            <p className="text-sm font-medium text-red-600">
                              Unbudgeted spending
                            </p>
                          ) : (
                            <p className={`text-sm font-medium ${category.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {category.remaining >= 0 ? 'Remaining: ' : 'Over by: '}
                              {formatCurrency(Math.abs(category.remaining))}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isUnbudgeted || category.percentUsed > 100
                              ? 'bg-red-500'
                              : category.percentUsed > 80
                              ? 'bg-orange-500'
                              : 'bg-blue-500'
                          }`}
                          style={{ width: `${isUnbudgeted ? '100' : Math.min(category.percentUsed, 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {isUnbudgeted 
                          ? 'Not included in budget' 
                          : `${category.percentUsed.toFixed(1)}% used`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Recent Transactions */}
          <Card title="Recent Transactions">
            {recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No transactions recorded for this month.</p>
                <p className="text-sm text-gray-400 mt-2">Go to Track Expenses to add transactions.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Date</th>
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Description</th>
                      <th className="text-left py-2 px-3 text-sm font-semibold text-gray-700">Category</th>
                      <th className="text-right py-2 px-3 text-sm font-semibold text-gray-700">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-sm text-gray-600">
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td className="py-2 px-3 text-sm text-gray-800">{transaction.description}</td>
                        <td className="py-2 px-3 text-sm text-gray-600">
                          {transaction.category}
                          {transaction.subCategory && (
                            <span className="text-gray-400"> • {transaction.subCategory}</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-sm text-right font-medium text-gray-800">
                          {formatCurrency(transaction.amountLocal || transaction.amount, transaction.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default Dashboard;

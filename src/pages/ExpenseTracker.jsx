import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import { useTransactions } from '../hooks/useTransactions';
import { getCategoryNames, getSubcategories, CURRENCIES } from '../utils/categories';
import { formatCurrency, formatDate } from '../utils/calculations';

const ExpenseTracker = () => {
  const { transactions, loading, addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filterCategory, setFilterCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: '',
    subCategory: '',
    amount: '',
    currency: 'USD',
    paymentMethod: '',
    notes: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset subcategory when category changes
      ...(name === 'category' ? { subCategory: '' } : {}),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const transactionData = {
      ...formData,
      amount: parseFloat(formData.amount),
      amountLocal: parseFloat(formData.amount),
      amountUSD: parseFloat(formData.amount), // In a real app, you'd convert this
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }

    handleCloseModal();
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      date: transaction.date?.split('T')[0] || new Date().toISOString().split('T')[0],
      description: transaction.description || '',
      category: transaction.category || '',
      subCategory: transaction.subCategory || '',
      amount: transaction.amount?.toString() || transaction.amountLocal?.toString() || '',
      currency: transaction.currency || 'USD',
      paymentMethod: transaction.paymentMethod || '',
      notes: transaction.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: '',
      subCategory: '',
      amount: '',
      currency: 'USD',
      paymentMethod: '',
      notes: '',
    });
  };

  const handleOpenModal = () => {
    setEditingTransaction(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: '',
      subCategory: '',
      amount: '',
      currency: 'USD',
      paymentMethod: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  // Filter transactions
  const filteredTransactions = transactions.filter(transaction => {
    const matchesCategory = !filterCategory || transaction.category === filterCategory;
    const matchesSearch = !searchTerm || 
      transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.subCategory?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate statistics
  const thisMonthTransactions = transactions.filter(t => {
    const date = new Date(t.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const thisMonthTotal = thisMonthTransactions.reduce((sum, t) => sum + (t.amountLocal || t.amount || 0), 0);
  const thisMonthCount = thisMonthTransactions.length;
  const averageTransaction = thisMonthCount > 0 ? thisMonthTotal / thisMonthCount : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Track Expenses</h1>
          <p className="text-gray-600">Record your daily expenses and transactions</p>
        </div>
        <Button onClick={handleOpenModal}>
          + Add Expense
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">This Month's Expenses</p>
                <p className="text-3xl font-bold text-orange-600">{formatCurrency(thisMonthTotal)}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Transactions This Month</p>
                <p className="text-3xl font-bold text-blue-600">{thisMonthCount}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Average Transaction</p>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(averageTransaction)}</p>
              </div>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by description or category..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter by Category
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">All Categories</option>
                  {getCategoryNames().map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Transactions Table */}
          <Card title={`All Transactions (${filteredTransactions.length})`}>
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No transactions found.</p>
                <p className="text-sm text-gray-400 mt-2">
                  {transactions.length === 0 
                    ? 'Click "Add Expense" to record your first transaction.'
                    : 'Try adjusting your filters.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Category</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Payment</th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatDate(transaction.date)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm font-medium text-gray-800">
                            {transaction.description}
                          </div>
                          {transaction.notes && (
                            <div className="text-xs text-gray-500 mt-1">
                              {transaction.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          <div>{transaction.category}</div>
                          {transaction.subCategory && (
                            <div className="text-xs text-gray-500">{transaction.subCategory}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {transaction.paymentMethod || '-'}
                        </td>
                        <td className="py-3 px-4 text-sm text-right font-semibold text-gray-800">
                          {formatCurrency(transaction.amountLocal || transaction.amount, transaction.currency)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEdit(transaction)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(transaction.id)}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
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

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingTransaction ? 'Edit Transaction' : 'Add Expense'}
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" form="transaction-form">
              {editingTransaction ? 'Update' : 'Add'}
            </Button>
          </>
        }
      >
        <form id="transaction-form" onSubmit={handleSubmit}>
          <Input
            label="Date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            required
          />

          <Input
            label="Description"
            type="text"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="e.g., Grocery shopping at Whole Foods"
            required
          />

          <Select
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            options={getCategoryNames()}
            required
          />

          {formData.category && (
            <Select
              label="Subcategory"
              name="subCategory"
              value={formData.subCategory}
              onChange={handleInputChange}
              options={getSubcategories(formData.category)}
              placeholder="Select a subcategory (optional)"
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Amount"
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="0.00"
              min="0"
              step="0.01"
              required
            />

            <Select
              label="Currency"
              name="currency"
              value={formData.currency}
              onChange={handleInputChange}
              options={CURRENCIES}
              required
            />
          </div>

          <Input
            label="Payment Method"
            type="text"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleInputChange}
            placeholder="e.g., Credit Card, Cash, Debit"
          />

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional notes about this transaction..."
            ></textarea>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExpenseTracker;

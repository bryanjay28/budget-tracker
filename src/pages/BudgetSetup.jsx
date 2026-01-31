import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import { useBudgetTemplates } from '../hooks/useBudgetTemplates';
import { getCategoryNames, getSubcategories, CURRENCIES, FREQUENCIES } from '../utils/categories';
import { formatCurrency } from '../utils/calculations';
import { needsMigration, migrateOldBudgetsToTemplates } from '../utils/migration';

const BudgetSetup = () => {
  const { templates, loading, addTemplate, updateTemplate, deleteTemplate, addItem, updateItem, deleteItem, refresh } = useBudgetTemplates();
  const [showMigrationBanner, setShowMigrationBanner] = useState(false);

  useEffect(() => {
    if (!loading) {
      setShowMigrationBanner(needsMigration());
    }
  }, [loading]);

  const handleMigration = () => {
    const result = migrateOldBudgetsToTemplates();
    if (result.success) {
      alert(result.message);
      setShowMigrationBanner(false);
      refresh(); // Reload templates
    } else {
      alert(result.message);
    }
  };
  
  // Template modal state
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateFormData, setTemplateFormData] = useState({
    name: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
  });

  // Item modal state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [itemFormData, setItemFormData] = useState({
    category: '',
    subCategory: '',
    plannedAmount: '',
    currency: 'USD',
    frequency: 'monthly',
    notes: '',
  });

  // Template handlers
  const handleTemplateInputChange = (e) => {
    const { name, value } = e.target;
    setTemplateFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTemplateSubmit = (e) => {
    e.preventDefault();
    const templateData = {
      ...templateFormData,
      startDate: templateFormData.startDate ? new Date(templateFormData.startDate).toISOString() : new Date().toISOString(),
      endDate: templateFormData.endDate ? new Date(templateFormData.endDate).toISOString() : null,
      items: [],
    };

    if (editingTemplate) {
      updateTemplate(editingTemplate.id, templateData);
    } else {
      addTemplate(templateData);
    }

    handleCloseTemplateModal();
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template);
    setTemplateFormData({
      name: template.name || '',
      startDate: template.startDate ? new Date(template.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      endDate: template.endDate ? new Date(template.endDate).toISOString().split('T')[0] : '',
    });
    setIsTemplateModalOpen(true);
  };

  const handleDeleteTemplate = (id) => {
    if (window.confirm('Are you sure you want to delete this budget template? This will delete all budget items within it.')) {
      deleteTemplate(id);
    }
  };

  const handleCloseTemplateModal = () => {
    setIsTemplateModalOpen(false);
    setEditingTemplate(null);
    setTemplateFormData({
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
    });
  };

  const handleOpenTemplateModal = () => {
    setEditingTemplate(null);
    setTemplateFormData({
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
    });
    setIsTemplateModalOpen(true);
  };

  // Item handlers
  const handleItemInputChange = (e) => {
    const { name, value } = e.target;
    setItemFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'category' ? { subCategory: '' } : {}),
    }));
  };

  const handleItemSubmit = (e) => {
    e.preventDefault();
    const itemData = {
      ...itemFormData,
      plannedAmount: parseFloat(itemFormData.plannedAmount),
    };

    if (editingItem) {
      updateItem(selectedTemplateId, editingItem.id, itemData);
    } else {
      addItem(selectedTemplateId, itemData);
    }

    handleCloseItemModal();
  };

  const handleAddItem = (templateId) => {
    setSelectedTemplateId(templateId);
    setEditingItem(null);
    setItemFormData({
      category: '',
      subCategory: '',
      plannedAmount: '',
      currency: 'USD',
      frequency: 'monthly',
      notes: '',
    });
    setIsItemModalOpen(true);
  };

  const handleEditItem = (templateId, item) => {
    setSelectedTemplateId(templateId);
    setEditingItem(item);
    setItemFormData({
      category: item.category || '',
      subCategory: item.subCategory || '',
      plannedAmount: item.plannedAmount?.toString() || '',
      currency: item.currency || 'USD',
      frequency: item.frequency || 'monthly',
      notes: item.notes || '',
    });
    setIsItemModalOpen(true);
  };

  const handleDeleteItem = (templateId, itemId) => {
    if (window.confirm('Are you sure you want to delete this budget item?')) {
      deleteItem(templateId, itemId);
    }
  };

  const handleCloseItemModal = () => {
    setIsItemModalOpen(false);
    setEditingItem(null);
    setSelectedTemplateId(null);
    setItemFormData({
      category: '',
      subCategory: '',
      plannedAmount: '',
      currency: 'USD',
      frequency: 'monthly',
      notes: '',
    });
  };

  // Helper functions
  const formatDateRange = (startDate, endDate) => {
    const start = startDate ? new Date(startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Unknown';
    const end = endDate ? new Date(endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Ongoing';
    return `${start} - ${end}`;
  };

  const isCurrentTemplate = (template) => {
    const now = new Date();
    const start = template.startDate ? new Date(template.startDate) : null;
    const end = template.endDate ? new Date(template.endDate) : null;
    return (!start || now >= start) && (!end || now <= end);
  };

  const calculateTemplateTotal = (template) => {
    return template.items
      ? template.items.filter(i => i.frequency === 'monthly').reduce((sum, item) => sum + (item.plannedAmount || 0), 0)
      : 0;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Budget Setup</h1>
          <p className="text-gray-600">Manage budget templates for different time periods</p>
        </div>
        <Button onClick={handleOpenTemplateModal}>
          + Create New Budget Period
        </Button>
      </div>

      {/* Migration Banner */}
      {showMigrationBanner && (
        <Card className="mb-6 border-2 border-blue-300">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                🔄 Budget Structure Update Available
              </h3>
              <p className="text-blue-800 mb-3">
                We've detected old budget data. We can automatically migrate it to the new budget template structure, 
                which makes it easier to manage budgets across different time periods.
              </p>
              <div className="flex gap-3">
                <Button onClick={handleMigration} variant="primary">
                  Migrate Now
                </Button>
                <Button onClick={() => setShowMigrationBanner(false)} variant="secondary">
                  Remind Me Later
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading...</p>
        </div>
      ) : templates.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No budget templates yet.</p>
            <p className="text-sm text-gray-400 mb-6">Create your first budget template to get started!</p>
            <Button onClick={handleOpenTemplateModal}>
              Create Your First Budget
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {templates.map((template) => {
            const isCurrent = isCurrentTemplate(template);
            const templateTotal = calculateTemplateTotal(template);
            const monthlyItems = template.items ? template.items.filter(i => i.frequency === 'monthly') : [];
            const otherItems = template.items ? template.items.filter(i => i.frequency !== 'monthly') : [];

            return (
              <Card 
                key={template.id}
                className="mb-8"
                title={
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-gray-800">
                        {template.name || 'Unnamed Budget'}
                      </h2>
                      {isCurrent && (
                        <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          ✓ Current
                        </span>
                      )}
                      <span className="text-sm text-gray-500">
                        📅 {formatDateRange(template.startDate, template.endDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-semibold text-blue-600">
                        {formatCurrency(templateTotal)}/month
                      </span>
                      <Button size="sm" variant="outline" onClick={() => handleEditTemplate(template)}>
                        Edit Period
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleDeleteTemplate(template.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                }
              >
                {/* Monthly Items */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-gray-700">Monthly Budget Items</h3>
                    <Button size="sm" onClick={() => handleAddItem(template.id)}>
                      + Add Item
                    </Button>
                  </div>

                  {monthlyItems.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                      <p className="text-gray-500 text-sm">No monthly items yet. Click "Add Item" to add categories.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Category</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Subcategory</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Notes</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {monthlyItems.map((item) => (
                            <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 text-sm font-medium text-gray-800">
                                {item.category}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-600">
                                {item.subCategory || '-'}
                              </td>
                              <td className="py-3 px-4 text-sm text-right font-semibold text-blue-600">
                                {formatCurrency(item.plannedAmount, item.currency)}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-600">
                                {item.notes || '-'}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end space-x-2">
                                  <button
                                    onClick={() => handleEditItem(template.id, item)}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(template.id, item.id)}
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
                </div>

                {/* Other Frequency Items */}
                {otherItems.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-3">Other Budget Items</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Category</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Subcategory</th>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Frequency</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {otherItems.map((item) => (
                            <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 text-sm font-medium text-gray-800">
                                {item.category}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-600">
                                {item.subCategory || '-'}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-600">
                                {item.frequency}
                              </td>
                              <td className="py-3 px-4 text-sm text-right font-semibold text-blue-600">
                                {formatCurrency(item.plannedAmount, item.currency)}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end space-x-2">
                                  <button
                                    onClick={() => handleEditItem(template.id, item)}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(template.id, item.id)}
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
                  </div>
                )}
              </Card>
            );
          })}
        </>
      )}

      {/* Template Modal */}
      <Modal
        isOpen={isTemplateModalOpen}
        onClose={handleCloseTemplateModal}
        title={editingTemplate ? 'Edit Budget Period' : 'Create New Budget Period'}
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseTemplateModal}>
              Cancel
            </Button>
            <Button type="submit" form="template-form">
              {editingTemplate ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form id="template-form" onSubmit={handleTemplateSubmit}>
          <Input
            label="Budget Name"
            type="text"
            name="name"
            value={templateFormData.name}
            onChange={handleTemplateInputChange}
            placeholder="e.g., 2024-2025 Budget, Summer Budget"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              name="startDate"
              value={templateFormData.startDate}
              onChange={handleTemplateInputChange}
              required
            />

            <Input
              label="End Date"
              type="date"
              name="endDate"
              value={templateFormData.endDate}
              onChange={handleTemplateInputChange}
              placeholder="Leave empty for ongoing"
            />
          </div>

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>Tip:</strong> Create a budget template for each distinct time period. 
              For example: "Jan 2024 - Jun 2025" and "Jun 2025 - Ongoing". 
              After creating the period, you can add budget categories and amounts to it.
            </p>
          </div>
        </form>
      </Modal>

      {/* Item Modal */}
      <Modal
        isOpen={isItemModalOpen}
        onClose={handleCloseItemModal}
        title={editingItem ? 'Edit Budget Item' : 'Add Budget Item'}
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseItemModal}>
              Cancel
            </Button>
            <Button type="submit" form="item-form">
              {editingItem ? 'Update' : 'Add'}
            </Button>
          </>
        }
      >
        <form id="item-form" onSubmit={handleItemSubmit}>
          <Select
            label="Category"
            name="category"
            value={itemFormData.category}
            onChange={handleItemInputChange}
            options={getCategoryNames()}
            required
          />

          {itemFormData.category && (
            <Select
              label="Subcategory"
              name="subCategory"
              value={itemFormData.subCategory}
              onChange={handleItemInputChange}
              options={getSubcategories(itemFormData.category)}
              placeholder="Select a subcategory (optional)"
            />
          )}

          <Input
            label="Planned Amount"
            type="number"
            name="plannedAmount"
            value={itemFormData.plannedAmount}
            onChange={handleItemInputChange}
            placeholder="0.00"
            min="0"
            step="0.01"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Currency"
              name="currency"
              value={itemFormData.currency}
              onChange={handleItemInputChange}
              options={CURRENCIES}
              required
            />

            <Select
              label="Frequency"
              name="frequency"
              value={itemFormData.frequency}
              onChange={handleItemInputChange}
              options={FREQUENCIES}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              name="notes"
              value={itemFormData.notes}
              onChange={handleItemInputChange}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional notes..."
            ></textarea>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BudgetSetup;

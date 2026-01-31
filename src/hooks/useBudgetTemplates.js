import { useState, useEffect } from 'react';
import { budgetTemplateStorage } from '../utils/storage';

/**
 * Custom hook for managing budget templates
 */
export const useBudgetTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    setLoading(true);
    const data = budgetTemplateStorage.getAll();
    // Sort by start date (most recent first)
    data.sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate) : new Date(0);
      const dateB = b.startDate ? new Date(b.startDate) : new Date(0);
      return dateB - dateA;
    });
    setTemplates(data);
    setLoading(false);
  };

  const addTemplate = (template) => {
    const newTemplate = budgetTemplateStorage.add(template);
    setTemplates(prev => [newTemplate, ...prev].sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate) : new Date(0);
      const dateB = b.startDate ? new Date(b.startDate) : new Date(0);
      return dateB - dateA;
    }));
    return newTemplate;
  };

  const updateTemplate = (id, updates) => {
    const updated = budgetTemplateStorage.update(id, updates);
    if (updated) {
      setTemplates(prev => prev.map(t => t.id === id ? updated : t));
    }
    return updated;
  };

  const deleteTemplate = (id) => {
    budgetTemplateStorage.delete(id);
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const addItem = (templateId, item) => {
    const newItem = budgetTemplateStorage.addItem(templateId, item);
    if (newItem) {
      loadTemplates(); // Reload to get updated template
    }
    return newItem;
  };

  const updateItem = (templateId, itemId, updates) => {
    const updated = budgetTemplateStorage.updateItem(templateId, itemId, updates);
    if (updated) {
      loadTemplates(); // Reload to get updated template
    }
    return updated;
  };

  const deleteItem = (templateId, itemId) => {
    const success = budgetTemplateStorage.deleteItem(templateId, itemId);
    if (success) {
      loadTemplates(); // Reload to get updated template
    }
    return success;
  };

  // Get the active template for a specific date
  const getActiveTemplate = (date) => {
    const targetDate = new Date(date);
    return templates.find(template => {
      const start = template.startDate ? new Date(template.startDate) : null;
      const end = template.endDate ? new Date(template.endDate) : null;
      const afterStart = !start || targetDate >= start;
      const beforeEnd = !end || targetDate <= end;
      return afterStart && beforeEnd;
    });
  };

  return {
    templates,
    loading,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    addItem,
    updateItem,
    deleteItem,
    getActiveTemplate,
    refresh: loadTemplates,
  };
};

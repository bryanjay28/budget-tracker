/**
 * Data migration utilities
 */

import { budgetStorage, budgetTemplateStorage } from './storage';

/**
 * Migrate old budget structure to new template structure
 * This groups old individual budgets by their date ranges into templates
 */
export const migrateOldBudgetsToTemplates = () => {
  const oldBudgets = budgetStorage.getAll();
  const existingTemplates = budgetTemplateStorage.getAll();

  // If no old budgets or already have templates, skip
  if (oldBudgets.length === 0 || existingTemplates.length > 0) {
    return {
      success: false,
      message: 'No migration needed',
    };
  }

  try {
    // Group old budgets by their start/end dates
    const budgetGroups = {};
    
    oldBudgets.forEach(budget => {
      const startDate = budget.startDate || new Date().toISOString();
      const endDate = budget.endDate || null;
      const key = `${startDate}_${endDate}`;
      
      if (!budgetGroups[key]) {
        budgetGroups[key] = {
          startDate,
          endDate,
          items: [],
        };
      }
      
      // Convert old budget format to new item format
      budgetGroups[key].items.push({
        category: budget.category,
        subCategory: budget.subCategory,
        plannedAmount: budget.plannedAmount,
        currency: budget.currency || 'USD',
        frequency: budget.frequency || 'monthly',
        notes: budget.notes || '',
      });
    });

    // Create templates from grouped budgets
    let templatesCreated = 0;
    Object.entries(budgetGroups).forEach(([key, group], index) => {
      const startYear = group.startDate ? new Date(group.startDate).getFullYear() : new Date().getFullYear();
      const template = {
        name: `Migrated Budget ${index + 1} (${startYear})`,
        startDate: group.startDate,
        endDate: group.endDate,
        items: group.items,
      };
      
      budgetTemplateStorage.add(template);
      templatesCreated++;
    });

    return {
      success: true,
      message: `Successfully migrated ${oldBudgets.length} budget items into ${templatesCreated} template(s)`,
      templatesCreated,
      itemsMigrated: oldBudgets.length,
    };
  } catch (error) {
    console.error('Migration error:', error);
    return {
      success: false,
      message: `Migration failed: ${error.message}`,
    };
  }
};

/**
 * Check if migration is needed
 */
export const needsMigration = () => {
  const oldBudgets = budgetStorage.getAll();
  const templates = budgetTemplateStorage.getAll();
  
  return oldBudgets.length > 0 && templates.length === 0;
};

export default { migrateOldBudgetsToTemplates, needsMigration };

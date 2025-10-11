// Personal Finance Tracker - Storage Module
// Handles all data storage operations using localStorage

class FinanceStorage {
    constructor() {
        this.STORAGE_KEY = 'finance_tracker_data';
        this.CATEGORIES_KEY = 'finance_tracker_categories';
        this.SETTINGS_KEY = 'finance_tracker_settings';
        this.initializeStorage();
    }

    // Initialize storage with default data if empty
    initializeStorage() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.CATEGORIES_KEY)) {
            const defaultCategories = [
                'Jedzenie', 'Transport', 'Rozrywka', 'Zakupy', 'Rachunki',
                'Zdrowie', 'Edukacja', 'Podróże', 'Inne'
            ];
            localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(defaultCategories));
        }
        if (!localStorage.getItem(this.SETTINGS_KEY)) {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify({
                theme: 'light',
                currency: 'PLN'
            }));
        }
    }

    // Transaction operations
    getAllTransactions() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading transactions:', error);
            return [];
        }
    }

    saveTransaction(transaction) {
        try {
            const transactions = this.getAllTransactions();
            const newTransaction = {
                ...transaction,
                id: Date.now().toString(),
                date: transaction.date || new Date().toISOString().split('T')[0]
            };
            transactions.push(newTransaction);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
            return newTransaction;
        } catch (error) {
            console.error('Error saving transaction:', error);
            throw new Error('Nie udało się zapisać transakcji');
        }
    }

    updateTransaction(id, updatedTransaction) {
        try {
            const transactions = this.getAllTransactions();
            const index = transactions.findIndex(t => t.id === id);
            if (index === -1) {
                throw new Error('Transakcja nie znaleziona');
            }
            transactions[index] = { ...transactions[index], ...updatedTransaction };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(transactions));
            return transactions[index];
        } catch (error) {
            console.error('Error updating transaction:', error);
            throw error;
        }
    }

    deleteTransaction(id) {
        try {
            const transactions = this.getAllTransactions();
            const filteredTransactions = transactions.filter(t => t.id !== id);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredTransactions));
            return true;
        } catch (error) {
            console.error('Error deleting transaction:', error);
            throw new Error('Nie udało się usunąć transakcji');
        }
    }

    // Category operations
    getCategories() {
        try {
            const data = localStorage.getItem(this.CATEGORIES_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error loading categories:', error);
            return [];
        }
    }

    addCategory(category) {
        try {
            const categories = this.getCategories();
            if (categories.includes(category)) {
                throw new Error('Kategoria już istnieje');
            }
            categories.push(category);
            localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(categories));
            return categories;
        } catch (error) {
            console.error('Error adding category:', error);
            throw error;
        }
    }

    removeCategory(category) {
        try {
            const categories = this.getCategories();
            const filteredCategories = categories.filter(c => c !== category);
            localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(filteredCategories));

            // Also remove category from existing transactions
            const transactions = this.getAllTransactions();
            const updatedTransactions = transactions.map(t =>
                t.category === category ? { ...t, category: 'Inne' } : t
            );
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedTransactions));

            return filteredCategories;
        } catch (error) {
            console.error('Error removing category:', error);
            throw error;
        }
    }

    // Settings operations
    getSettings() {
        try {
            const data = localStorage.getItem(this.SETTINGS_KEY);
            return data ? JSON.parse(data) : { theme: 'light', currency: 'PLN' };
        } catch (error) {
            console.error('Error loading settings:', error);
            return { theme: 'light', currency: 'PLN' };
        }
    }

    updateSettings(newSettings) {
        try {
            const currentSettings = this.getSettings();
            const updatedSettings = { ...currentSettings, ...newSettings };
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(updatedSettings));
            return updatedSettings;
        } catch (error) {
            console.error('Error updating settings:', error);
            throw new Error('Nie udało się zaktualizować ustawień');
        }
    }

    // Data analysis methods
    getTransactionsByDateRange(startDate, endDate) {
        const transactions = this.getAllTransactions();
        return transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate);
        });
    }

    getTransactionsByCategory(category) {
        const transactions = this.getAllTransactions();
        return transactions.filter(t => t.category === category);
    }

    getTotalIncome() {
        const transactions = this.getAllTransactions();
        return transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    }

    getTotalExpenses() {
        const transactions = this.getAllTransactions();
        return transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    }

    getBalance() {
        return this.getTotalIncome() - this.getTotalExpenses();
    }

    getExpensesByCategory() {
        const transactions = this.getAllTransactions();
        const expenses = transactions.filter(t => t.type === 'expense');

        const categoryTotals = {};
        expenses.forEach(t => {
            const category = t.category || 'Inne';
            categoryTotals[category] = (categoryTotals[category] || 0) + parseFloat(t.amount);
        });

        return Object.entries(categoryTotals).map(([category, amount]) => ({
            category,
            amount
        }));
    }

    // Export/Import methods
    exportData() {
        return {
            transactions: this.getAllTransactions(),
            categories: this.getCategories(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            if (data.transactions) {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data.transactions));
            }
            if (data.categories) {
                localStorage.setItem(this.CATEGORIES_KEY, JSON.stringify(data.categories));
            }
            if (data.settings) {
                localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(data.settings));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            throw new Error('Nie udało się zaimportować danych');
        }
    }

    // Clear all data
    clearAllData() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            localStorage.removeItem(this.CATEGORIES_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
            this.initializeStorage();
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            throw new Error('Nie udało się wyczyścić danych');
        }
    }
}

// Create global instance
const financeStorage = new FinanceStorage();

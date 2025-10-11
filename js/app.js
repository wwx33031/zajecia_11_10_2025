// Personal Finance Tracker - Main Application Module
// Coordinates all modules and handles global application logic

class FinanceApp {
    constructor() {
        this.storage = financeStorage;
        this.ui = null;
        this.charts = null;
        this.export = null;

        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeModules());
        } else {
            this.initializeModules();
        }
    }

    initializeModules() {
        try {
            // Initialize UI module
            this.ui = new FinanceUI();

            // Initialize Charts module (will load Chart.js if needed)
            this.charts = new FinanceCharts();

            // Initialize Export module
            this.export = new FinanceExport();

            // Setup global event listeners
            this.setupGlobalEventListeners();

            // Load initial data
            this.loadInitialData();

            console.log('Personal Finance Tracker initialized successfully');
        } catch (error) {
            console.error('Error initializing application:', error);
            this.showError('Wystąpił błąd podczas inicjalizacji aplikacji');
        }
    }

    setupGlobalEventListeners() {
        // Handle storage events (for multi-tab sync)
        window.addEventListener('storage', (e) => {
            if (e.key === this.storage.STORAGE_KEY) {
                this.refreshAllData();
            }
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            this.showNotification('Połączenie z internetem zostało przywrócone', 'success');
        });

        window.addEventListener('offline', () => {
            this.showNotification('Brak połączenia z internetem - dane są zapisywane lokalnie', 'warning');
        });

        // Handle beforeunload (save state)
        window.addEventListener('beforeunload', () => {
            this.saveAppState();
        });

        // Handle visibility change (refresh data when tab becomes visible)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.refreshAllData();
            }
        });
    }

    loadInitialData() {
        try {
            // Load and display initial transactions
            if (this.ui) {
                this.ui.renderTransactions();
                this.ui.updateSummary();
            }

            // Render initial charts
            if (this.charts) {
                this.charts.renderCharts();
            }

            // Load categories into form
            if (this.ui) {
                this.ui.loadCategories();
            }

            // Set default date
            if (this.ui) {
                this.ui.setDefaultDate();
            }
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Wystąpił błąd podczas ładowania danych');
        }
    }

    refreshAllData() {
        try {
            if (this.ui) {
                this.ui.renderTransactions();
                this.ui.updateSummary();
            }

            if (this.charts) {
                this.charts.renderCharts();
            }
        } catch (error) {
            console.error('Error refreshing data:', error);
        }
    }

    saveAppState() {
        try {
            // Save current application state
            const appState = {
                lastSave: new Date().toISOString(),
                version: '1.0.0'
            };

            localStorage.setItem('finance_tracker_app_state', JSON.stringify(appState));
        } catch (error) {
            console.error('Error saving app state:', error);
        }
    }

    // Global notification system
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // Add to DOM
        document.body.appendChild(notification);

        // Remove after delay
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Also log to console for debugging
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    // Data management methods
    clearAllData() {
        if (confirm('Czy na pewno chcesz usunąć wszystkie dane? Ta akcja jest nieodwracalna.')) {
            try {
                this.storage.clearAllData();
                this.refreshAllData();
                this.showNotification('Wszystkie dane zostały usunięte', 'success');
            } catch (error) {
                this.showError('Wystąpił błąd podczas usuwania danych');
            }
        }
    }

    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    this.storage.importData(data);
                    this.refreshAllData();
                    this.showNotification('Dane zostały zaimportowane pomyślnie', 'success');
                    resolve();
                } catch (error) {
                    this.showError('Błąd podczas importu danych: nieprawidłowy format pliku');
                    reject(error);
                }
            };

            reader.onerror = () => {
                this.showError('Błąd podczas odczytu pliku');
                reject(new Error('File read error'));
            };

            reader.readAsText(file);
        });
    }

    exportAllData() {
        try {
            const data = this.storage.exportData();

            // Add application metadata
            data.metadata = {
                appName: 'Personal Finance Tracker',
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                dataCount: data.transactions.length
            };

            return JSON.stringify(data, null, 2);
        } catch (error) {
            this.showError('Wystąpił błąd podczas eksportu danych');
            throw error;
        }
    }

    // Keyboard shortcuts
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + N - Add new transaction
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                const form = document.getElementById('transaction-form');
                if (form) {
                    form.querySelector('input[type="number"]').focus();
                }
            }

            // Ctrl/Cmd + E - Export data
            if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
                e.preventDefault();
                if (this.export) {
                    this.export.exportToCSV();
                }
            }

            // Ctrl/Cmd + D - Toggle theme
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                if (this.ui) {
                    this.ui.toggleTheme();
                }
            }
        });
    }

    // Performance monitoring
    measurePerformance(operation, fn) {
        const startTime = performance.now();
        const result = fn();
        const endTime = performance.now();

        console.log(`${operation} took ${endTime - startTime} milliseconds`);

        return result;
    }

    // Error handling
    handleError(error, context = '') {
        console.error(`Error in ${context}:`, error);

        // Show user-friendly error message
        let message = 'Wystąpił nieoczekiwany błąd';

        if (error.message) {
            message = error.message;
        }

        this.showError(message);

        // In production, you might want to send errors to a logging service
        // this.sendErrorToLoggingService(error, context);
    }

    // Backup and restore
    createBackup() {
        try {
            const backupData = {
                data: this.storage.exportData(),
                timestamp: new Date().toISOString(),
                version: '1.0.0'
            };

            const backupString = JSON.stringify(backupData, null, 2);
            this.downloadFile(backupString, `finance-backup-${new Date().toISOString().split('T')[0]}.json`, 'application/json');

            this.showNotification('Kopia zapasowa została utworzona', 'success');
        } catch (error) {
            this.handleError(error, 'createBackup');
        }
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';

        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    // Development helpers
    getDebugInfo() {
        return {
            transactionsCount: this.storage.getAllTransactions().length,
            categoriesCount: this.storage.getCategories().length,
            theme: this.storage.getSettings().theme,
            userAgent: navigator.userAgent,
            localStorageSize: this.getLocalStorageSize(),
            timestamp: new Date().toISOString()
        };
    }

    getLocalStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return total;
    }

    // Public API for external scripts
    getPublicAPI() {
        return {
            storage: this.storage,
            ui: this.ui,
            charts: this.charts,
            export: this.export,
            app: this,

            // Convenience methods
            addTransaction: (transaction) => this.storage.saveTransaction(transaction),
            getTransactions: () => this.storage.getAllTransactions(),
            refreshUI: () => this.refreshAllData(),
            showNotification: (message, type) => this.showNotification(message, type)
        };
    }
}

// Initialize application
const financeApp = new FinanceApp();

// Make public API available globally
window.FinanceTrackerAPI = financeApp.getPublicAPI();

// Add to global event listeners for transaction updates
document.addEventListener('transactionsUpdated', () => {
    // This can be used by other modules to trigger updates
    console.log('Transactions updated');
});

// Development helpers (only in development mode)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.debug = {
        app: financeApp,
        storage: financeStorage,
        clearData: () => financeApp.clearAllData(),
        getDebugInfo: () => financeApp.getDebugInfo(),
        measurePerformance: (operation, fn) => financeApp.measurePerformance(operation, fn)
    };
}

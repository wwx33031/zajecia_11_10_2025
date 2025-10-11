// Personal Finance Tracker - Charts Module
// Handles all chart generation and visualization

class FinanceCharts {
    constructor() {
        this.expensesChart = null;
        this.trendChart = null;
        this.init();
    }

    init() {
        this.loadChartJS();
        this.setupEventListeners();
    }

    loadChartJS() {
        // Check if Chart.js is already loaded
        if (typeof Chart !== 'undefined') {
            this.renderCharts();
            return;
        }

        // Load Chart.js from CDN
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = () => {
            this.renderCharts();
        };
        script.onerror = () => {
            console.error('Failed to load Chart.js');
            this.showChartError();
        };
        document.head.appendChild(script);
    }

    setupEventListeners() {
        // Re-render charts when transactions change
        document.addEventListener('transactionsUpdated', () => {
            this.renderCharts();
        });
    }

    renderCharts() {
        if (typeof Chart === 'undefined') {
            return;
        }

        this.renderExpensesChart();
        this.renderTrendChart();
    }

    renderExpensesChart() {
        const ctx = document.getElementById('expenses-chart');
        if (!ctx) return;

        const expensesByCategory = financeStorage.getExpensesByCategory();

        if (expensesByCategory.length === 0) {
            this.showNoDataMessage(ctx, 'Brak danych do wyświetlenia wykresu');
            return;
        }

        // Destroy existing chart
        if (this.expensesChart) {
            this.expensesChart.destroy();
        }

        // Prepare data
        const labels = expensesByCategory.map(item => item.category);
        const data = expensesByCategory.map(item => item.amount);
        const backgroundColors = this.generateColors(data.length);

        this.expensesChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: backgroundColors,
                    borderWidth: 2,
                    borderColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#2d2d2d' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#e9ecef' : '#212529'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${this.formatCurrency(context.parsed)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderTrendChart() {
        const ctx = document.getElementById('trend-chart');
        if (!ctx) return;

        const transactions = financeStorage.getAllTransactions();

        if (transactions.length === 0) {
            this.showNoDataMessage(ctx, 'Brak danych do wyświetlenia wykresu');
            return;
        }

        // Group transactions by month
        const monthlyData = this.groupTransactionsByMonth(transactions);

        if (monthlyData.length === 0) {
            this.showNoDataMessage(ctx, 'Brak danych do wyświetlenia wykresu');
            return;
        }

        // Destroy existing chart
        if (this.trendChart) {
            this.trendChart.destroy();
        }

        // Prepare data
        const labels = monthlyData.map(item => item.month);
        const incomeData = monthlyData.map(item => item.income);
        const expenseData = monthlyData.map(item => item.expenses);

        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Przychody',
                        data: incomeData,
                        borderColor: '#5cb85c',
                        backgroundColor: 'rgba(92, 184, 92, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Wydatki',
                        data: expenseData,
                        borderColor: '#d9534f',
                        backgroundColor: 'rgba(217, 83, 79, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#e9ecef' : '#212529'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `${context.dataset.label}: ${this.formatCurrency(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#495057' : '#dee2e6'
                        },
                        ticks: {
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#adb5bd' : '#6c757d'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#495057' : '#dee2e6'
                        },
                        ticks: {
                            color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#adb5bd' : '#6c757d',
                            callback: (value) => this.formatCurrency(value)
                        }
                    }
                }
            }
        });
    }

    groupTransactionsByMonth(transactions) {
        const monthlyGroups = {};

        transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthlyGroups[monthKey]) {
                monthlyGroups[monthKey] = {
                    month: this.formatMonthYear(date),
                    income: 0,
                    expenses: 0
                };
            }

            if (transaction.type === 'income') {
                monthlyGroups[monthKey].income += parseFloat(transaction.amount);
            } else {
                monthlyGroups[monthKey].expenses += parseFloat(transaction.amount);
            }
        });

        return Object.values(monthlyGroups).sort((a, b) => a.month.localeCompare(b.month));
    }

    formatMonthYear(date) {
        return date.toLocaleDateString('pl-PL', {
            year: 'numeric',
            month: 'short'
        });
    }

    generateColors(count) {
        const baseColors = [
            '#4a6fa5', '#5cb85c', '#d9534f', '#f0ad4e', '#5bc0de',
            '#9370db', '#ff69b4', '#32cd32', '#ff4500', '#00ced1',
            '#ff1493', '#00fa9a', '#ff6347', '#4169e1', '#da70d6'
        ];

        if (count <= baseColors.length) {
            return baseColors.slice(0, count);
        }

        // Generate additional colors if needed
        const colors = [...baseColors];
        for (let i = baseColors.length; i < count; i++) {
            const hue = (i * 137.508) % 360; // Golden angle approximation
            colors.push(`hsl(${hue}, 70%, 60%)`);
        }

        return colors;
    }

    showNoDataMessage(ctx, message) {
        const { width, height } = ctx.canvas.getBoundingClientRect();

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw message
        ctx.fillStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? '#adb5bd' : '#6c757d';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, width / 2, height / 2);
    }

    showChartError() {
        console.error('Chart.js failed to load. Charts will not be available.');

        // Show error message in chart containers
        const chartContainers = document.querySelectorAll('.chart-box');
        chartContainers.forEach(container => {
            const canvas = container.querySelector('canvas');
            if (canvas) {
                this.showNoDataMessage(canvas.getContext('2d'), 'Błąd ładowania wykresów');
            }
        });
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('pl-PL', {
            style: 'currency',
            currency: 'PLN'
        }).format(amount);
    }

    // Method to manually refresh charts (useful for external calls)
    refreshCharts() {
        this.renderCharts();
    }
}

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.financeCharts = new FinanceCharts();
});

// Personal Finance Tracker - UI Module
// Handles all DOM manipulation and user interface interactions

class FinanceUI {
  constructor() {
    this.transactionForm = document.getElementById("transaction-form");
    this.transactionsList = document.getElementById("transactions-list");
    this.filterCategory = document.getElementById("filter-category");
    this.filterDateFrom = document.getElementById("filter-date-from");
    this.filterDateTo = document.getElementById("filter-date-to");
    this.sortDateBtn = document.getElementById("sort-date");
    this.sortAmountBtn = document.getElementById("sort-amount");
    this.themeToggle = document.getElementById("theme-toggle");

    this.currentSort = { field: "date", direction: "desc" };
    this.currentFilters = {};

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadCategories();
    this.loadTheme();
    this.renderTransactions();
    this.updateSummary();
  }

  setupEventListeners() {
    // Form submission
    this.transactionForm.addEventListener("submit", (e) =>
      this.handleFormSubmit(e)
    );

    // Filter events
    this.filterCategory.addEventListener("change", () => this.applyFilters());
    this.filterDateFrom.addEventListener("change", () => this.applyFilters());
    this.filterDateTo.addEventListener("change", () => this.applyFilters());

    document
      .getElementById("apply-filters")
      .addEventListener("click", () => this.applyFilters());
    document
      .getElementById("clear-filters")
      .addEventListener("click", () => this.clearFilters());

    // Sort events
    this.sortDateBtn.addEventListener("click", () =>
      this.sortTransactions("date")
    );
    this.sortAmountBtn.addEventListener("click", () =>
      this.sortTransactions("amount")
    );

    // Theme toggle
    this.themeToggle.addEventListener("click", () => this.toggleTheme());

    // Delete transaction events (delegated)
    this.transactionsList.addEventListener("click", (e) => {
      if (e.target.classList.contains("delete-btn")) {
        const id = e.target.dataset.id;
        this.deleteTransaction(id);
      }
    });
  }

  // Form handling
  handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData(this.transactionForm);
    const rawAmount = formData.get("amount");
    const transactionType = formData.get("type") || "expense";

    // Parsuj kwotę - dla przychodów domyślnie 0, dla wydatków wymagana
    let amount;
    if (transactionType === "income") {
      amount = parseFloat(rawAmount || 0);
    } else {
      amount = parseFloat(rawAmount || "");
      if (isNaN(amount)) amount = 0;
    }

    const rawDescription = formData.get("description") || "";
    const trimmedDescription = rawDescription.trim();

    console.log("Raw description from form:", rawDescription);
    console.log("Trimmed description:", trimmedDescription);
    console.log("Description length:", trimmedDescription.length);

    const transaction = {
      amount: amount,
      description: trimmedDescription,
      category: formData.get("category") || "",
      date: formData.get("date") || "",
      type: transactionType,
    };

    console.log("Transaction object:", transaction);

    // Validation
    if (!this.validateTransaction(transaction)) {
      return;
    }

    try {
      financeStorage.saveTransaction(transaction);
      this.transactionForm.reset();
      this.setDefaultDate();
      this.renderTransactions();
      this.updateSummary();
      this.showNotification("Transakcja została dodana pomyślnie!", "success");
    } catch (error) {
      console.error("Error saving transaction:", error);
      this.showNotification(error.message, "error");
    }
  }

  validateTransaction(transaction) {
    // Sprawdź czy kwota jest prawidłową liczbą
    if (isNaN(transaction.amount) || transaction.amount < 0) {
      this.showNotification(
        "Kwota musi być prawidłową liczbą większą lub równą 0",
        "error"
      );
      return false;
    }

    // Sprawdź czy kwota jest większa niż 0 dla wydatków
    if (transaction.type === "expense" && transaction.amount <= 0) {
      this.showNotification("Kwota wydatku musi być większa niż 0", "error");
      return false;
    }

    // Dla przychodów kwota 0 jest akceptowalna
    if (transaction.type === "income" && transaction.amount < 0) {
      this.showNotification("Kwota przychodu nie może być ujemna", "error");
      return false;
    }
    console.log("Validating description:", transaction.description);
    console.log(
      "Description length:",
      transaction.description ? transaction.description.length : "undefined"
    );

    if (!transaction.description || transaction.description.length === 0) {
      this.showNotification("Opis jest wymagany", "error");
      return false;
    }
    if (!transaction.category) {
      this.showNotification("Kategoria jest wymagana", "error");
      return false;
    }
    if (!transaction.date) {
      this.showNotification("Data jest wymagana", "error");
      return false;
    }
    return true;
  }

  // Category management
  loadCategories() {
    const categories = financeStorage.getCategories();
    const categorySelect = document.getElementById("category");
    const filterCategorySelect = document.getElementById("filter-category");

    // Clear existing options (except placeholder)
    categorySelect.innerHTML = '<option value="">Wybierz kategorię</option>';
    filterCategorySelect.innerHTML = '<option value="">Wszystkie</option>';

    // Add categories
    categories.forEach((category) => {
      const option1 = document.createElement("option");
      option1.value = category;
      option1.textContent = category;
      categorySelect.appendChild(option1);

      const option2 = document.createElement("option");
      option2.value = category;
      option2.textContent = category;
      filterCategorySelect.appendChild(option2);
    });
  }

  // Transaction rendering
  renderTransactions() {
    let transactions = financeStorage.getAllTransactions();

    // Apply filters
    transactions = this.applyFiltersToTransactions(transactions);

    // Apply sorting
    transactions = this.sortTransactionsArray(
      transactions,
      this.currentSort.field,
      this.currentSort.direction
    );

    this.transactionsList.innerHTML = "";

    if (transactions.length === 0) {
      this.transactionsList.innerHTML =
        '<p class="loading">Brak transakcji do wyświetlenia</p>';
      return;
    }

    transactions.forEach((transaction) => {
      const transactionElement = this.createTransactionElement(transaction);
      this.transactionsList.appendChild(transactionElement);
    });
  }

  createTransactionElement(transaction) {
    const div = document.createElement("div");
    div.className = `transaction-item ${transaction.type}`;
    div.innerHTML = `
            <div class="transaction-content">
                <div class="transaction-date">${this.formatDate(
                  transaction.date
                )}</div>
                <div class="transaction-description">${this.escapeHtml(
                  transaction.description
                )}</div>
                <div class="transaction-category">${this.escapeHtml(
                  transaction.category
                )}</div>
                <div class="transaction-amount ${transaction.type}">
                    ${this.formatCurrency(transaction.amount)}
                </div>
                <button class="delete-btn" data-id="${
                  transaction.id
                }">🗑️</button>
            </div>
        `;
    return div;
  }

  // Filtering
  applyFilters() {
    this.currentFilters = {
      category: this.filterCategory.value,
      dateFrom: this.filterDateFrom.value,
      dateTo: this.filterDateTo.value,
    };
    this.renderTransactions();
  }

  clearFilters() {
    this.filterCategory.value = "";
    this.filterDateFrom.value = "";
    this.filterDateTo.value = "";
    this.currentFilters = {};
    this.renderTransactions();
  }

  applyFiltersToTransactions(transactions) {
    return transactions.filter((transaction) => {
      // Category filter
      if (
        this.currentFilters.category &&
        transaction.category !== this.currentFilters.category
      ) {
        return false;
      }

      // Date range filter
      if (
        this.currentFilters.dateFrom &&
        transaction.date < this.currentFilters.dateFrom
      ) {
        return false;
      }
      if (
        this.currentFilters.dateTo &&
        transaction.date > this.currentFilters.dateTo
      ) {
        return false;
      }

      return true;
    });
  }

  // Sorting
  sortTransactions(field) {
    if (this.currentSort.field === field) {
      this.currentSort.direction =
        this.currentSort.direction === "asc" ? "desc" : "asc";
    } else {
      this.currentSort.field = field;
      this.currentSort.direction = "desc";
    }

    this.updateSortButtons();
    this.renderTransactions();
  }

  sortTransactionsArray(transactions, field, direction) {
    return transactions.sort((a, b) => {
      let valueA, valueB;

      if (field === "date") {
        valueA = new Date(a.date);
        valueB = new Date(b.date);
      } else if (field === "amount") {
        valueA = parseFloat(a.amount);
        valueB = parseFloat(b.amount);
      } else {
        valueA = a[field];
        valueB = b[field];
      }

      if (direction === "asc") {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });
  }

  updateSortButtons() {
    this.sortDateBtn.classList.toggle(
      "active",
      this.currentSort.field === "date"
    );
    this.sortAmountBtn.classList.toggle(
      "active",
      this.currentSort.field === "amount"
    );

    this.sortDateBtn.textContent = `Sortuj po dacie ${
      this.currentSort.field === "date"
        ? this.currentSort.direction === "asc"
          ? "↑"
          : "↓"
        : ""
    }`;
    this.sortAmountBtn.textContent = `Sortuj po kwocie ${
      this.currentSort.field === "amount"
        ? this.currentSort.direction === "asc"
          ? "↑"
          : "↓"
        : ""
    }`;
  }

  // Delete transaction
  deleteTransaction(id) {
    if (confirm("Czy na pewno chcesz usunąć tę transakcję?")) {
      try {
        financeStorage.deleteTransaction(id);
        this.renderTransactions();
        this.updateSummary();
        this.showNotification("Transakcja została usunięta", "success");
      } catch (error) {
        this.showNotification(error.message, "error");
      }
    }
  }

  // Summary update
  updateSummary() {
    const transactions = financeStorage.getAllTransactions();
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    document.getElementById("total-balance").textContent =
      this.formatCurrency(balance);
    document.getElementById("total-income").textContent =
      this.formatCurrency(totalIncome);
    document.getElementById("total-expenses").textContent =
      this.formatCurrency(totalExpenses);

    // Update balance color
    const balanceElement = document.getElementById("total-balance");
    balanceElement.className =
      balance >= 0 ? "balance positive" : "balance negative";
  }

  // Theme management
  loadTheme() {
    const settings = financeStorage.getSettings();
    document.documentElement.setAttribute("data-theme", settings.theme);
    this.updateThemeIcon(settings.theme);
  }

  toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.setAttribute("data-theme", newTheme);
    financeStorage.updateSettings({ theme: newTheme });
    this.updateThemeIcon(newTheme);

    this.showNotification(
      `Przełączono na motyw ${newTheme === "dark" ? "ciemny" : "jasny"}`,
      "success"
    );
  }

  updateThemeIcon(theme) {
    this.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  // Utility methods
  setDefaultDate() {
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("date").value = today;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL");
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    }).format(amount);
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  showNotification(message, type = "info") {
    // Remove existing notifications
    const existingNotification = document.querySelector(".notification");
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create new notification
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 3000);
  }
}

// Initialize UI when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.financeUI = new FinanceUI();
});

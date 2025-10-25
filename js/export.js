// Personal Finance Tracker - Export Module
// Handles data export functionality (CSV, PDF)

class FinanceExport {
  constructor() {
    this.exportCsvBtn = document.getElementById("export-csv");
    this.exportPdfBtn = document.getElementById("export-pdf");
    this.init();
  }

  init() {
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.exportCsvBtn.addEventListener("click", () => this.exportToCSV());
    this.exportPdfBtn.addEventListener("click", () => this.exportToPDF());
  }

  // CSV Export
  exportToCSV() {
    try {
      const transactions = financeStorage.getAllTransactions();

      if (transactions.length === 0) {
        this.showNotification("Brak transakcji do eksportu", "error");
        return;
      }

      // Prepare CSV data
      const headers = ["Data", "Opis", "Kategoria", "Kwota", "Typ"];
      const csvData = transactions.map((transaction) => [
        transaction.date,
        `"${transaction.description.replace(/"/g, '""')}"`,
        transaction.category,
        transaction.amount,
        transaction.type === "income" ? "Przychód" : "Wydatek",
      ]);

      // Create CSV content
      const csvContent = [
        headers.join(","),
        ...csvData.map((row) => row.join(",")),
      ].join("\n");

      // Create and download file
      this.downloadFile(csvContent, "transakcje.csv", "text/csv");

      this.showNotification("Dane zostały wyeksportowane do CSV", "success");
    } catch (error) {
      console.error("CSV Export error:", error);
      this.showNotification("Błąd podczas eksportu CSV", "error");
    }
  }

  // PDF Export (simplified - creates HTML that can be printed as PDF)
  exportToPDF() {
    try {
      const transactions = financeStorage.getAllTransactions();
      const settings = financeStorage.getSettings();

      if (transactions.length === 0) {
        this.showNotification("Brak transakcji do eksportu", "error");
        return;
      }

      // Create PDF content
      const pdfContent = this.generatePDFContent(transactions, settings);

      // Open in new window for printing
      const printWindow = window.open("", "_blank");
      printWindow.document.write(pdfContent);
      printWindow.document.close();
      printWindow.print();

      this.showNotification("Dokument został przygotowany do druku", "success");
    } catch (error) {
      console.error("PDF Export error:", error);
      this.showNotification("Błąd podczas eksportu PDF", "error");
    }
  }

  generatePDFContent(transactions, settings) {
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Raport Finansowy</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        max-width: 800px;
                        margin: 0 auto;
                        padding: 20px;
                        line-height: 1.6;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                        border-bottom: 2px solid #333;
                        padding-bottom: 20px;
                    }
                    .summary {
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                        gap: 20px;
                        margin-bottom: 30px;
                    }
                    .summary-card {
                        border: 1px solid #ddd;
                        padding: 15px;
                        text-align: center;
                        background: #f9f9f9;
                    }
                    .summary-card h3 {
                        margin: 0 0 10px 0;
                        color: #333;
                    }
                    .summary-card .balance {
                        font-size: 1.5em;
                        font-weight: bold;
                        color: ${balance >= 0 ? "#28a745" : "#dc3545"};
                    }
                    .summary-card .income {
                        font-size: 1.5em;
                        font-weight: bold;
                        color: #28a745;
                    }
                    .summary-card .expense {
                        font-size: 1.5em;
                        font-weight: bold;
                        color: #dc3545;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 20px;
                    }
                    th, td {
                        border: 1px solid #ddd;
                        padding: 12px;
                        text-align: left;
                    }
                    th {
                        background-color: #f2f2f2;
                        font-weight: bold;
                    }
                    .income-row {
                        color: #28a745;
                    }
                    .expense-row {
                        color: #dc3545;
                    }
                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        font-size: 0.9em;
                        color: #666;
                    }
                    @media print {
                        body { margin: 0; }
                        .header, .summary, .footer { margin: 20px 0; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Personal Finance Tracker</h1>
                    <h2>Raport Finansowy</h2>
                    <p>Wygenerowano: ${new Date().toLocaleDateString(
                      "pl-PL"
                    )}</p>
                </div>

                <div class="summary">
                    <div class="summary-card">
                        <h3>Saldo</h3>
                        <div class="balance">${this.formatCurrency(
                          balance
                        )}</div>
                    </div>
                    <div class="summary-card">
                        <h3>Przychody</h3>
                        <div class="income">${this.formatCurrency(
                          totalIncome
                        )}</div>
                    </div>
                    <div class="summary-card">
                        <h3>Wydatki</h3>
                        <div class="expense">${this.formatCurrency(
                          totalExpenses
                        )}</div>
                    </div>
                </div>

                <h3>Lista transakcji (${transactions.length})</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Opis</th>
                            <th>Kategoria</th>
                            <th>Kwota</th>
                            <th>Typ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${transactions
                          .map(
                            (transaction) => `
                            <tr class="${transaction.type}-row">
                                <td>${this.formatDate(transaction.date)}</td>
                                <td>${this.escapeHtml(
                                  transaction.description
                                )}</td>
                                <td>${this.escapeHtml(
                                  transaction.category
                                )}</td>
                                <td>${this.formatCurrency(
                                  transaction.amount
                                )}</td>
                                <td>${
                                  transaction.type === "income"
                                    ? "Przychód"
                                    : "Wydatek"
                                }</td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>

                <div class="footer">
                    <p>Raport wygenerowany przez Personal Finance Tracker</p>
                </div>
            </body>
            </html>
        `;
  }

  // Utility method for downloading files
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  // Utility methods
  formatCurrency(amount) {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    }).format(amount);
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("pl-PL");
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  showNotification(message, type = "info") {
    // Use the same notification system as UI module
    if (window.financeUI && window.financeUI.showNotification) {
      window.financeUI.showNotification(message, type);
    } else {
      // Fallback notification
      alert(message);
    }
  }
}

// Initialize export functionality when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.financeExport = new FinanceExport();
});

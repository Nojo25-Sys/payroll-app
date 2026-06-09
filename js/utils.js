// ===== FONCTIONS UTILITAIRES =====

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('fr-FR');
}

function formatMonthYear(monthString) {
  const [year, month] = monthString.split('-');
  return new Date(year, month - 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric'
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(value);
}

function getDaysCount(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

function getCurrentMonth() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export {
  formatDate,
  formatMonthYear,
  formatCurrency,
  getDaysCount,
  getCurrentMonth
};
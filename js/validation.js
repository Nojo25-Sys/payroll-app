import { t } from './translations.js';

class ValidationManager {
  constructor() {
    this.errors = new Map();
  }

  showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    this.clearFieldError(fieldId);
    field.classList.add('error');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.id = `${fieldId}-error`;
    field.parentNode.insertBefore(errorDiv, field.nextSibling);
    this.errors.set(fieldId, errorDiv);
  }

  clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.remove('error');
    const errorDiv = document.getElementById(`${fieldId}-error`);
    if (errorDiv) errorDiv.remove();
    this.errors.delete(fieldId);
  }

  clearAllErrors() {
    this.errors.forEach((_, fieldId) => this.clearFieldError(fieldId));
  }

  validateRequired(fieldId, value) {
    if (!value || value.trim() === '') {
      this.showFieldError(fieldId, t('errorFillRequired'));
      return false;
    }
    this.clearFieldError(fieldId);
    return true;
  }

  validateEmail(fieldId, value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      this.showFieldError(fieldId, 'Email invalide');
      return false;
    }
    this.clearFieldError(fieldId);
    return true;
  }

  validatePositiveNumber(fieldId, value) {
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) {
      this.showFieldError(fieldId, 'Doit être positif');
      return false;
    }
    this.clearFieldError(fieldId);
    return true;
  }

  showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:10000;display:flex;flex-direction:column;gap:10px;';
      document.body.appendChild(container);
    }
    const notification = document.createElement('div');
    const bgColor = type === 'success' ? '#10b981' : type === 'error' ? '#e74c3c' : '#3b82f6';
    notification.style.cssText = `padding:15px 20px;background:${bgColor};color:white;border-radius:8px;min-width:250px;font-weight:500;`;
    notification.textContent = message;
    container.appendChild(notification);
    setTimeout(() => notification.remove(), 4000);
  }

  confirm(message) {
    return window.confirm(message);
  }
}

export { ValidationManager };

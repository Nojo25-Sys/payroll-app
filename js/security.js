// ===== SÉCURITÉ ET SANITIZATION =====

class SecurityManager {
  constructor() {
    this.allowedTags = new Set(['b', 'i', 'u', 'em', 'strong', 'a', 'br', 'p']);
    this.allowedAttributes = new Map([
      ['a', ['href', 'title', 'target']],
      ['img', ['src', 'alt', 'title', 'width', 'height']]
    ]);
  }

  // Sanitize HTML to prevent XSS attacks
  sanitizeHTML(html) {
    if (!html || typeof html !== 'string') return '';
    
    // Remove script tags and event handlers
    let sanitized = html
      .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
      .replace(/<iframe\b[^>]*>([\s\S]*?)<\/iframe>/gim, '')
      .replace(/<object\b[^>]*>([\s\S]*?)<\/object>/gim, '')
      .replace(/<embed\b[^>]*>/gim, '')
      .replace(/on\w+="[^"]*"/gim, '')
      .replace(/on\w+='[^']*'/gim, '')
      .replace(/javascript:/gim, '')
      .replace(/data:/gim, '')
      .replace(/vbscript:/gim, '');

    return sanitized;
  }

  // Escape HTML special characters
  escapeHTML(text) {
    if (!text || typeof text !== 'string') return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Sanitize user input before display
  sanitizeInput(input) {
    if (!input) return '';
    
    if (typeof input === 'string') {
      return this.escapeHTML(input.trim());
    }
    
    return String(input);
  }

  // Validate and sanitize email
  sanitizeEmail(email) {
    if (!email || typeof email !== 'string') return '';
    
    const sanitized = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    return emailRegex.test(sanitized) ? sanitized : '';
  }

  // Sanitize phone number
  sanitizePhone(phone) {
    if (!phone || typeof phone !== 'string') return '';
    
    // Keep only digits, spaces, +, -, (, )
    const sanitized = phone.replace(/[^\d\s\+\-\(\)]/g, '');
    return sanitized;
  }

  // Sanitize numeric input
  sanitizeNumber(value, defaultValue = 0) {
    if (value === null || value === undefined || value === '') return defaultValue;
    
    const num = parseFloat(String(value).replace(/[^\d.-]/g, ''));
    return isNaN(num) ? defaultValue : num;
  }

  // Sanitize date input
  sanitizeDate(date) {
    if (!date) return '';
    
    const sanitized = String(date).trim();
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (dateRegex.test(sanitized)) {
      const dateObj = new Date(sanitized);
      if (!isNaN(dateObj.getTime())) {
        return sanitized;
      }
    }
    
    return '';
  }

  // Validate and sanitize SIRET (French company ID)
  sanitizeSIRET(siret) {
    if (!siret || typeof siret !== 'string') return '';
    
    const sanitized = siret.replace(/\D/g, '');
    
    // SIRET must be 14 digits
    if (sanitized.length === 14) {
      return sanitized;
    }
    
    return '';
  }

  // Generate a random token for CSRF protection
  generateToken() {
    const array = new Uint32Array(4);
    crypto.getRandomValues(array);
    return Array.from(array, dec => dec.toString(16)).join('');
  }

  // Check if input contains potential XSS patterns
  containsXSS(input) {
    if (!input || typeof input !== 'string') return false;
    
    const xssPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
      /data:/i,
      /vbscript:/i
    ];

    return xssPatterns.some(pattern => pattern.test(input));
  }

  // Safe innerHTML setter with sanitization
  setSafeHTML(element, html) {
    if (!element) return;
    
    const sanitized = this.sanitizeHTML(html);
    element.innerHTML = sanitized;
  }

  // Safe text content setter
  setSafeText(element, text) {
    if (!element) return;
    
    element.textContent = this.sanitizeInput(text);
  }
}

export { SecurityManager };

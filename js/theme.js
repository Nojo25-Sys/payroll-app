// ===== GESTION DES THÈMES =====

class ThemeManager {
  constructor() {
    this.currentTheme = localStorage.getItem('theme') || 'light';
    this.applyTheme(this.currentTheme);
  }

  setTheme(theme) {
    this.currentTheme = theme;
    localStorage.setItem('theme', theme);
    this.applyTheme(theme);
  }

  applyTheme(theme) {
    const root = document.documentElement;

    if (theme === 'dark') {
      root.style.setProperty('--primary', '#3b82f6');
      root.style.setProperty('--primary-dark', '#1e40af');
      root.style.setProperty('--secondary', '#94a3b8');
      root.style.setProperty('--success', '#10b981');
      root.style.setProperty('--danger', '#ef4444');
      root.style.setProperty('--light-bg', '#1e293b');
      root.style.setProperty('--border', '#334155');
      root.style.setProperty('--text-dark', '#f1f5f9');
      root.style.setProperty('--text-light', '#cbd5e1');
      document.body.classList.add('dark-theme');
      document.body.classList.remove('light-theme');
    } else {
      root.style.setProperty('--primary', '#2563eb');
      root.style.setProperty('--primary-dark', '#1e40af');
      root.style.setProperty('--secondary', '#64748b');
      root.style.setProperty('--success', '#10b981');
      root.style.setProperty('--danger', '#ef4444');
      root.style.setProperty('--light-bg', '#f8fafc');
      root.style.setProperty('--border', '#e2e8f0');
      root.style.setProperty('--text-dark', '#1e293b');
      root.style.setProperty('--text-light', '#64748b');
      document.body.classList.add('light-theme');
      document.body.classList.remove('dark-theme');
    }
  }

  getTheme() {
    return this.currentTheme;
  }
}

const themeManager = new ThemeManager();

export { themeManager };
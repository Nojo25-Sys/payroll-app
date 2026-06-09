import '../css/styles.css';
import { Employee, Payslip, Leave, Company } from './models.js';
import { StorageManager } from './storage.js';
import { t, setLanguage } from './translations.js';
import { themeManager } from './theme.js';
import { EmployeeManager } from './employees.js';
import { PayrollManager } from './payroll.js';
import { LeaveManager } from './leaves.js';
import { ExportManager } from './export.js';
import { ValidationManager } from './validation.js';
import { SecurityManager } from './security.js';
import { formatDate, formatMonthYear, getCurrentMonth } from './utils.js';

class PayrollApp {
  constructor() {
    this.employees = [];
    this.payslips = [];
    this.leaves = [];
    this.company = new Company();
    this.storage = new StorageManager();

    // Managers
    this.employeeManager = new EmployeeManager(this);
    this.payrollManager = new PayrollManager(this);
    this.leaveManager = new LeaveManager(this);
    this.exportManager = new ExportManager(this);
    this.validation = new ValidationManager();
    this.security = new SecurityManager();

    // Pour édition employé
    this.currentEditingEmployeeId = null;

    this.load();
    this.init();
  }

  // APRÈS
load() {
    this.employees = this.storage.load('employees', []);
    this.payslips = this.storage.load('payslips', []);
    let leavesData = this.storage.load('leaves', []);
    
    // Reconstruire les instances Leave
    this.leaves = leavesData.map(leave => {
      const newLeave = new Leave(leave.employeeId, leave.startDate, leave.endDate, leave.type, leave.reason);
      newLeave.id = leave.id;
      newLeave.status = leave.status;
      newLeave.createdAt = leave.createdAt;
      return newLeave;
    });

    this.company = this.storage.load('company', new Company());
  }

  init() {
    this.renderUI();
    this.attachEvents();
    this.render();
  }

  renderUI() {
    const appDiv = document.getElementById('app');
    appDiv.innerHTML = `
      <div class="container">
        <header>
          <div class="header-left">
            <h1>💼 ${t('title')}</h1>
            <p class="subtitle">${t('subtitle')}</p>
          </div>
          <div class="header-right">
            <select id="languageSelector" class="language-selector">
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
            <select id="themeSelector" class="language-selector">
              <option value="light">${t('light')}</option>
              <option value="dark">${t('dark')}</option>
            </select>
          </div>
        </header>

        <div class="tabs">
          <button class="tab-btn active" data-tab="employees">${t('employees')}</button>
          <button class="tab-btn" data-tab="leaves">${t('leaves')}</button>
          <button class="tab-btn" data-tab="payroll">${t('payroll')}</button>
          <button class="tab-btn" data-tab="history">${t('history')}</button>
          <button class="tab-btn" data-tab="reports">${t('reports')}</button>
          <button class="tab-btn" data-tab="settings">${t('settings')}</button>
        </div>

        <!-- TAB: Employés -->
        <div id="employees" class="tab-content active">
          <div class="form-section">
            <h2>${t('addEmployee')}</h2>
            <form id="employeeForm">
              <div class="form-row">
                <div class="form-group">
                  <label>${t('fullName')}</label>
                  <input type="text" id="empName" required>
                </div>
                <div class="form-group">
                  <label>${t('email')}</label>
                  <input type="email" id="empEmail" required>
                </div>
                <div class="form-group">
                  <label>${t('phone')}</label>
                  <input type="tel" id="empPhone">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('monthlySalary')}</label>
                  <input type="number" id="empSalary" step="100" required>
                </div>
                <div class="form-group">
                  <label>${t('position')}</label>
                  <input type="text" id="empPosition" required>
                </div>
                <div class="form-group">
                  <label>${t('hireDate')}</label>
                  <input type="date" id="empHireDate" required>
                </div>
              </div>
              <button type="submit" class="btn btn-primary">${t('addBtn')}</button>
            </form>
          </div>

          <div class="form-section">
            <h2>${t('employeesList')}</h2>
            <div id="employeesList" class="list-container"></div>
          </div>
        </div>

        <!-- TAB: Congés -->
        <div id="leaves" class="tab-content">
          <div class="form-section">
            <h2>${t('requestLeave')}</h2>
            <form id="leaveForm">
              <div class="form-row">
                <div class="form-group">
                  <label>${t('selectEmployee')}</label>
                  <select id="leaveEmployee" required>
                    <option value="">-- ${t('selectEmployee')} --</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>${t('leaveType')}</label>
                  <select id="leaveType" required>
                    <option value="annual">${t('annualLeave')}</option>
                    <option value="sick">${t('sickLeave')}</option>
                    <option value="unpaid">${t('unpaidLeave')}</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('startDate')}</label>
                  <input type="date" id="leaveStartDate" required>
                </div>
                <div class="form-group">
                  <label>${t('endDate')}</label>
                  <input type="date" id="leaveEndDate" required>
                </div>
                <div class="form-group">
                  <label>${t('reason')}</label>
                  <input type="text" id="leaveReason">
                </div>
              </div>
              <button type="submit" class="btn btn-primary">${t('requestBtn')}</button>
            </form>
          </div>

          <div class="form-section">
            <h2>${t('leaveHistory')}</h2>
            <div id="leavesList" class="list-container"></div>
          </div>
        </div>

        <!-- TAB: Fiches de Paie -->
        <div id="payroll" class="tab-content">
          <div class="form-section">
            <h2>${t('generatePayslip')}</h2>
            <form id="payrollForm">
              <div class="form-row">
                <div class="form-group">
                  <label>${t('selectEmployee')}</label>
                  <select id="payrollEmployee" required>
                    <option value="">-- ${t('selectEmployee')} --</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>${t('month')}</label>
                  <input type="month" id="payrollMonth" required>
                </div>
                <div class="form-group">
                  <label>${t('daysWorked')}</label>
                  <input type="number" id="payrollDays" value="22" min="1" max="31">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('overtimeHours')}</label>
                  <input type="number" id="payrollOvertimeHours" value="0" step="0.5">
                </div>
                <div class="form-group">
                  <label>${t('bonuses')}</label>
                  <input type="number" id="payrollBonus" value="0" step="0.01">
                </div>
                <div class="form-group">
                  <label>${t('advances')}</label>
                  <input type="number" id="payrollAdvance" value="0" step="0.01">
                </div>
              </div>
              <button type="submit" class="btn btn-primary">${t('generateBtn')}</button>
            </form>
            <div id="payslipPreview"></div>
            <div id="payslipActions" style="margin-top: 20px; display: none;">
              <button type="button" class="btn btn-secondary" onclick="app.exportLastPayslipPDF()">
                📄 Exporter en PDF
              </button>
            </div>
          </div>
        </div>

        <!-- TAB: Historique -->
        <div id="history" class="tab-content">
          <div class="form-section">
            <h2>${t('history')}</h2>
            <div class="form-row">
              <div class="form-group">
                <label>${t('filterByEmployee')}</label>
                <select id="historyEmployee">
                  <option value="">-- ${t('allEmployees')} --</option>
                </select>
              </div>
              <div class="form-group">
                <label>${t('filterByPeriod')}</label>
                <select id="historyPeriod">
                  <option value="">-- ${t('allPeriods')} --</option>
                </select>
              </div>
            </div>
            <div id="historyList" class="list-container"></div>
            <div style="margin-top: 20px;">
              <button type="button" class="btn btn-secondary" onclick="app.exportHistoryToExcel()">
                📊 Exporter l'historique en Excel
              </button>
            </div>
          </div>
        </div>

        <!-- TAB: Rapports -->
        <div id="reports" class="tab-content">
          <div class="form-section">
            <h2>${t('statistics')}</h2>
            
            <h3>${t('globalSummary')}</h3>
            <div id="reportSummary" class="stats-grid"></div>

            <h3>${t('salariesByEmployee')}</h3>
            <div class="form-group">
              <label>${t('period')}</label>
              <select id="reportPeriod">
                <option value="">-- ${t('selectPeriod')} --</option>
              </select>
            </div>
            <div id="reportBySalary"></div>
            <div style="margin-top: 10px;">
              <button type="button" class="btn btn-secondary" onclick="app.exportSalaryReportToExcel()">
                📊 Exporter en Excel
              </button>
            </div>

            <h3>${t('leavesByEmployee')}</h3>
            <div id="reportByLeaves"></div>
            <div style="margin-top: 10px;">
              <button type="button" class="btn btn-secondary" onclick="app.exportLeaveReportToExcel()">
                📊 Exporter en Excel
              </button>
            </div>
            
            <h3>Liste des Employés</h3>
            <div style="margin-top: 10px;">
              <button type="button" class="btn btn-secondary" onclick="app.exportEmployeesToExcel()">
                📊 Exporter la liste en Excel
              </button>
            </div>
          </div>
        </div>

        <!-- TAB: Paramètres -->
        <div id="settings" class="tab-content">
          <div class="form-section">
            <h2>${t('companySettings')}</h2>
            <form id="settingsForm">
              <h3>${t('companyInfo')}</h3>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('companyName')}</label>
                  <input type="text" id="companyName" required>
                </div>
                <div class="form-group">
                  <label>${t('address')}</label>
                  <input type="text" id="companyAddress" required>
                </div>
                <div class="form-group">
                  <label>${t('city')}</label>
                  <input type="text" id="companyCity" required>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('siret')}</label>
                  <input type="text" id="companySiret" required>
                </div>
              </div>

              <h3>${t('calcSettings')}</h3>
              <div class="form-row">
                <div class="form-group">
                  <label>${t('cotisationRate')}</label>
                  <input type="number" id="cotisationRate" value="23" step="0.1">
                </div>
                <div class="form-group">
                  <label>${t('taxRate')}</label>
                  <input type="number" id="taxRate" value="8" step="0.1">
                </div>
                <div class="form-group">
                  <label>${t('overtimeRate')}</label>
                  <input type="number" id="overtimeRate" value="18" step="0.01">
                </div>
              </div>
              <button type="submit" class="btn btn-primary">${t('saveBtn')}</button>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL: Édition Employé -->
      <div id="editModal" class="modal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>${t('edit')} ${t('employees')}</h2>
            <button type="button" class="close-btn" onclick="app.closeModal()">&times;</button>
          </div>
          <form id="editEmployeeForm">
            <div class="form-group">
              <label>${t('fullName')}</label>
              <input type="text" id="editEmpName" required>
            </div>
            <div class="form-group">
              <label>${t('email')}</label>
              <input type="email" id="editEmpEmail" required>
            </div>
            <div class="form-group">
              <label>${t('phone')}</label>
              <input type="tel" id="editEmpPhone">
            </div>
            <div class="form-group">
              <label>${t('position')}</label>
              <input type="text" id="editEmpPosition" required>
            </div>
            <div class="form-group">
              <label>${t('monthlySalary')}</label>
              <input type="number" id="editEmpSalary" step="100" required>
            </div>
            <div class="form-group">
              <label>${t('hireDate')}</label>
              <input type="date" id="editEmpHireDate" required>
            </div>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
              <button type="submit" class="btn btn-primary" style="flex: 1;">${t('save')}</button>
              <button type="button" class="btn btn-secondary" style="flex: 1;" onclick="app.closeModal()">${t('cancel')}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    // Set selectors
    document.getElementById('languageSelector').value = localStorage.getItem('language') || 'fr';
    document.getElementById('themeSelector').value = themeManager.getTheme();
  }

  attachEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e.target));
    });

    // Language
    document.getElementById('languageSelector').addEventListener('change', (e) => {
      setLanguage(e.target.value);
    });

    // Theme
    document.getElementById('themeSelector').addEventListener('change', (e) => {
      themeManager.setTheme(e.target.value);
    });

    // Forms
    document.getElementById('employeeForm').addEventListener('submit', (e) => this.handleEmployeeForm(e));
    document.getElementById('editEmployeeForm').addEventListener('submit', (e) => this.handleEditEmployeeForm(e));
    document.getElementById('leaveForm').addEventListener('submit', (e) => this.handleLeaveForm(e));
    document.getElementById('payrollForm').addEventListener('submit', (e) => this.handlePayrollForm(e));
    document.getElementById('settingsForm').addEventListener('submit', (e) => this.handleSettingsForm(e));

    // Filters
    document.getElementById('historyEmployee').addEventListener('change', () => this.renderHistory());
    document.getElementById('historyPeriod').addEventListener('change', () => this.renderHistory());
    document.getElementById('reportPeriod').addEventListener('change', () => this.generateReports());
  }

  switchTab(element) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    const tabId = element.dataset.tab;
    document.getElementById(tabId).classList.add('active');
    element.classList.add('active');
  }

  // ===== EMPLOYÉS =====
  handleEmployeeForm(e) {
    e.preventDefault();
    this.validation.clearAllErrors();
    
    const name = document.getElementById('empName').value;
    const email = document.getElementById('empEmail').value;
    const phone = document.getElementById('empPhone').value;
    const position = document.getElementById('empPosition').value;
    const salary = parseFloat(document.getElementById('empSalary').value);
    const hireDate = document.getElementById('empHireDate').value;

    // Validation inline
    let isValid = true;
    if (!this.validation.validateRequired('empName', name)) isValid = false;
    if (email && !this.validation.validateEmail('empEmail', email)) isValid = false;
    if (!this.validation.validateRequired('empPosition', position)) isValid = false;
    if (!this.validation.validatePositiveNumber('empSalary', salary)) isValid = false;
    if (!this.validation.validateRequired('empHireDate', hireDate)) isValid = false;

    if (isValid && this.employeeManager.addEmployee(name, email, phone, position, salary, hireDate)) {
      document.getElementById('employeeForm').reset();
      this.renderEmployees();
      this.updateSelects();
    }
  }

  editEmployeeHandler(id) {
    const employee = this.employeeManager.getEmployee(id);
    if (!employee) return;

    document.getElementById('editEmpName').value = employee.name;
    document.getElementById('editEmpEmail').value = employee.email;
    document.getElementById('editEmpPhone').value = employee.phone;
    document.getElementById('editEmpPosition').value = employee.position;
    document.getElementById('editEmpSalary').value = employee.salary;
    document.getElementById('editEmpHireDate').value = employee.hireDate;

    this.currentEditingEmployeeId = id;
    document.getElementById('editModal').classList.add('active');
  }

  closeModal() {
    document.getElementById('editModal').classList.remove('active');
    this.currentEditingEmployeeId = null;
  }

  handleEditEmployeeForm(e) {
    e.preventDefault();
    this.validation.clearAllErrors();

    const name = document.getElementById('editEmpName').value;
    const email = document.getElementById('editEmpEmail').value;
    const phone = document.getElementById('editEmpPhone').value;
    const position = document.getElementById('editEmpPosition').value;
    const salary = parseFloat(document.getElementById('editEmpSalary').value);
    const hireDate = document.getElementById('editEmpHireDate').value;

    // Validation inline
    let isValid = true;
    if (!this.validation.validateRequired('editEmpName', name)) isValid = false;
    if (email && !this.validation.validateEmail('editEmpEmail', email)) isValid = false;
    if (!this.validation.validateRequired('editEmpPosition', position)) isValid = false;
    if (!this.validation.validatePositiveNumber('editEmpSalary', salary)) isValid = false;
    if (!this.validation.validateRequired('editEmpHireDate', hireDate)) isValid = false;

    if (isValid && this.employeeManager.updateEmployee(
      this.currentEditingEmployeeId,
      name,
      email,
      phone,
      position,
      salary,
      hireDate
    )) {
      this.closeModal();
      this.renderEmployees();
      this.updateSelects();
    }
  }

  renderEmployees() {
    const container = document.getElementById('employeesList');
    if (this.employees.length === 0) {
      container.innerHTML = `<div class="no-data">${t('noEmployee')}</div>`;
      return;
    }

    container.innerHTML = this.employees.map(emp => `
      <div class="employee-card">
        <div class="employee-info">
          <h3>${this.security.escapeHTML(emp.name)}</h3>
          <p><strong>${this.security.escapeHTML(emp.position)}</strong> • ${emp.salary}€/mois</p>
          <p>${this.security.escapeHTML(emp.email)} • ${this.security.escapeHTML(emp.phone)}</p>
          <p style="font-size: 12px; color: #999;">${t('hireDate')}: ${formatDate(emp.hireDate)}</p>
        </div>
        <div class="employee-actions">
          <button class="btn btn-secondary" onclick="app.editEmployeeHandler(${emp.id})">${t('edit')}</button>
          <button class="btn btn-danger" onclick="app.deleteEmployeeHandler(${emp.id})">${t('delete')}</button>
        </div>
      </div>
    `).join('');
  }

  deleteEmployeeHandler(id) {
    if (this.employeeManager.deleteEmployee(id)) {
      this.renderEmployees();
      this.updateSelects();
    }
  }

  // ===== CONGÉS =====
  handleLeaveForm(e) {
    e.preventDefault();
    this.validation.clearAllErrors();
    
    const employeeId = parseInt(document.getElementById('leaveEmployee').value);
    const startDate = document.getElementById('leaveStartDate').value;
    const endDate = document.getElementById('leaveEndDate').value;
    const type = document.getElementById('leaveType').value;
    const reason = document.getElementById('leaveReason').value;

    // Validation inline
    let isValid = true;
    if (!this.validation.validateRequired('leaveEmployee', employeeId)) isValid = false;
    if (!this.validation.validateRequired('leaveStartDate', startDate)) isValid = false;
    if (!this.validation.validateRequired('leaveEndDate', endDate)) isValid = false;
    if (!this.validation.validateDateRange('leaveStartDate', 'leaveEndDate', startDate, endDate)) isValid = false;

    if (isValid && this.leaveManager.addLeave(employeeId, startDate, endDate, type, reason)) {
      document.getElementById('leaveForm').reset();
      this.renderLeaves();
    }
  }

  renderLeaves() {
    const container = document.getElementById('leavesList');
    if (this.leaves.length === 0) {
      container.innerHTML = `<div class="no-data">${t('noLeave')}</div>`;
      return;
    }

    const leaveTypes = {
      'annual': t('annualLeave'),
      'sick': t('sickLeave'),
      'unpaid': t('unpaidLeave')
    };

    const statusBadge = {
      'pending': `<span class="badge badge-pending">${t('requestLeave')}</span>`,
      'approved': `<span class="badge badge-approved">✅ ${t('approve')}</span>`,
      'rejected': `<span class="badge badge-rejected">❌ Rejeté</span>`
    };

    container.innerHTML = this.leaves.map(leave => {
      const emp = this.employees.find(e => e.id === leave.employeeId);
      const empName = emp ? this.security.escapeHTML(emp.name) : 'Employé supprimé';
      
      return `
        <div class="employee-card">
          <div class="employee-info">
            <h3>${empName}</h3>
            <p><strong>${leaveTypes[leave.type]}</strong> • ${leave.getDaysCount()} ${t('days')}</p>
            <p>Du ${formatDate(leave.startDate)} au ${formatDate(leave.endDate)}</p>
            <p style="font-size: 12px; color: #999;">${t('reason')}: ${this.security.escapeHTML(leave.reason || 'Non spécifiée')}</p>
          </div>
          <div class="employee-actions">
            ${statusBadge[leave.status]}
            <button class="btn btn-secondary" onclick="app.approveLeaveHandler(${leave.id})">${t('approve')}</button>
            <button class="btn btn-danger" onclick="app.deleteLeaveHandler(${leave.id})">${t('delete')}</button>
          </div>
        </div>
      `;
    }).join('');
  }

  approveLeaveHandler(id) {
    if (this.leaveManager.approveLeave(id)) {
      this.renderLeaves();
    }
  }

  deleteLeaveHandler(id) {
    if (this.leaveManager.deleteLeave(id)) {
      this.renderLeaves();
    }
  }

  // ===== FICHES DE PAIE =====
  handlePayrollForm(e) {
    e.preventDefault();
    this.validation.clearAllErrors();
    
    const employeeId = parseInt(document.getElementById('payrollEmployee').value);
    const month = document.getElementById('payrollMonth').value;
    const days = parseInt(document.getElementById('payrollDays').value);
    const overtimeHours = parseFloat(document.getElementById('payrollOvertimeHours').value);
    const bonus = parseFloat(document.getElementById('payrollBonus').value);
    const advance = parseFloat(document.getElementById('payrollAdvance').value);

    // Validation inline
    let isValid = true;
    if (!this.validation.validateRequired('payrollEmployee', employeeId)) isValid = false;
    if (!this.validation.validateRequired('payrollMonth', month)) isValid = false;
    if (!this.validation.validatePositiveNumber('payrollDays', days)) isValid = false;

    if (!isValid) return;

    const payslip = this.payrollManager.generatePayslip(employeeId, month, days, overtimeHours, bonus, advance);
    if (payslip) {
      const employee = this.employees.find(e => e.id === employeeId);
      this.lastGeneratedEmployee = employee;
      this.lastGeneratedPayslip = payslip;
      this.displayPayslip(employee, payslip);
      this.updateHistoryFilters();
      this.updateReportPeriods();
      document.getElementById('payrollForm').reset();
      document.getElementById('payslipActions').style.display = 'block';
    }
  }

  displayPayslip(employee, payslip) {
    const calc = this.payrollManager.calculatePayroll(employee, payslip);
    const monthName = formatMonthYear(payslip.month);

    const html = `
      <div class="payslip">
        <div class="payslip-header">
          <div class="payslip-title">${this.security.escapeHTML(this.company.name)}</div>
          <div>${this.security.escapeHTML(this.company.address)} - ${this.security.escapeHTML(this.company.city)}</div>
          <div>SIRET: ${this.company.siret}</div>
        </div>

        <div style="text-align: center; font-weight: bold; margin: 20px 0; font-size: 14px;">
          FICHE DE PAIE - ${monthName.toUpperCase()}
        </div>

        <div class="payslip-section">
          <div class="payslip-section-title">INFORMATIONS EMPLOYÉ</div>
          <div class="payslip-row">
            <span>Nom:</span>
            <span>${this.security.escapeHTML(employee.name)}</span>
          </div>
          <div class="payslip-row">
            <span>Poste:</span>
            <span>${this.security.escapeHTML(employee.position)}</span>
          </div>
          <div class="payslip-row">
            <span>Période:</span>
            <span>${payslip.days} ${t('days')} en ${monthName}</span>
          </div>
        </div>

        <div class="payslip-section">
          <div class="payslip-section-title">RÉMUNÉRATIONS</div>
          <div class="payslip-row">
            <span>Salaire de base (${payslip.days} ${t('days')}):</span>
            <span>${calc.baseSalary.toFixed(2)}€</span>
          </div>
          ${payslip.overtimeHours > 0 ? `
          <div class="payslip-row">
            <span>Heures supplémentaires (${payslip.overtimeHours}h):</span>
            <span>${calc.overtimePay.toFixed(2)}€</span>
          </div>
          ` : ''}
          ${payslip.bonus > 0 ? `
          <div class="payslip-row">
            <span>Primes:</span>
            <span>${payslip.bonus.toFixed(2)}€</span>
          </div>
          ` : ''}
          <div class="payslip-row" style="font-weight: bold; border-top: 1px solid #999; padding-top: 10px; margin-top: 10px;">
            <span>SALAIRE BRUT:</span>
            <span>${calc.grossSalary.toFixed(2)}€</span>
          </div>
        </div>

        <div class="payslip-section">
          <div class="payslip-section-title">DÉDUCTIONS</div>
          <div class="payslip-row">
            <span>Cotisations sociales (${this.company.cotisationRate}%):</span>
            <span>-${calc.cotisations.toFixed(2)}€</span>
          </div>
          <div class="payslip-row">
            <span>Taxes professionnelles (${this.company.taxRate}%):</span>
            <span>-${calc.taxes.toFixed(2)}€</span>
          </div>
          ${payslip.advance > 0 ? `
          <div class="payslip-row">
            <span>Avance sur salaire:</span>
            <span>-${payslip.advance.toFixed(2)}€</span>
          </div>
          ` : ''}
        </div>

        <div class="payslip-section payslip-total">
          <div class="payslip-row">
            <span>SALAIRE NET À PAYER:</span>
            <span style="font-size: 14px; color: #10b981;">${calc.netSalary.toFixed(2)}€</span>
          </div>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #999; font-size: 11px; color: #999; text-align: center;">
          Fiche de paie générée le ${new Date().toLocaleDateString('fr-FR')}
        </div>
      </div>
    `;

    document.getElementById('payslipPreview').innerHTML += html;
  }

  // ===== HISTORIQUE =====
  renderHistory() {
    const container = document.getElementById('historyList');
    const empFilter = document.getElementById('historyEmployee').value;
    const periodFilter = document.getElementById('historyPeriod').value;

    let filtered = this.payslips;
    if (empFilter) filtered = filtered.filter(p => p.employeeId == empFilter);
    if (periodFilter) filtered = filtered.filter(p => p.month === periodFilter);

    filtered.sort((a, b) => new Date(b.month) - new Date(a.month));

    if (filtered.length === 0) {
      container.innerHTML = `<div class="no-data">${t('noData')}</div>`;
      return;
    }

    container.innerHTML = filtered.map(payslip => {
      const emp = this.employees.find(e => e.id === payslip.employeeId);
      if (!emp) return ''; // Vérification: skip si employé non trouvé
      
      const calc = this.payrollManager.calculatePayroll(emp, payslip);
      const monthName = formatMonthYear(payslip.month);

      return `
        <div class="employee-card">
          <div class="employee-info">
            <h3>${this.security.escapeHTML(emp.name)}</h3>
            <p><strong>${monthName}</strong></p>
            <p>${t('gross')}: ${calc.grossSalary}€ • ${t('net')}: ${calc.netSalary}€</p>
            <p style="font-size: 12px; color: #999;">Généré le ${new Date(payslip.createdAt).toLocaleDateString('fr-FR')}</p>
          </div>
          <div class="employee-actions">
            <button class="btn btn-danger" onclick="app.deletePayslipHandler(${payslip.id})">${t('delete')}</button>
          </div>
        </div>
      `;
    }).join('');
  }

  updateHistoryFilters() {
    const empSelect = document.getElementById('historyEmployee');
    const periodSelect = document.getElementById('historyPeriod');

    const currentEmpValue = empSelect.value;
    const currentPeriodValue = periodSelect.value;

    empSelect.innerHTML = `<option value="">-- ${t('allEmployees')} --</option>`;
    empSelect.innerHTML += this.employees.map(emp => 
      `<option value="${emp.id}">${emp.name}</option>`
    ).join('');
    empSelect.value = currentEmpValue;

    const periods = [...new Set(this.payslips.map(p => p.month))].sort().reverse();
    periodSelect.innerHTML = `<option value="">-- ${t('allPeriods')} --</option>`;
    periodSelect.innerHTML += periods.map(period => {
      const monthName = formatMonthYear(period);
      return `<option value="${period}">${monthName}</option>`;
    }).join('');
    periodSelect.value = currentPeriodValue;

    this.renderHistory();
  }

  deletePayslipHandler(id) {
    if (this.payrollManager.deletePayslip(id)) {
      this.updateHistoryFilters();
      this.updateReportPeriods();
    }
  }

  // ===== RAPPORTS =====
  generateReports() {
    this.generateSummary();
    this.generateSalaryReport();
    this.generateLeaveReport();
  }

  generateSummary() {
    const totalEmployees = this.employees.length;
    const totalPayslips = this.payslips.length;
    const totalSalariesPaid = this.payslips.reduce((sum, p) => {
      const emp = this.employees.find(e => e.id === p.employeeId);
      if (!emp) return sum;
      const calc = this.payrollManager.calculatePayroll(emp, p);
      return sum + calc.netSalary;
    }, 0);

    const totalLeaves = this.leaves.length;
    const approvedLeaves = this.leaveManager.getApprovedLeaves().length;

    const summaryDiv = document.getElementById('reportSummary');
    summaryDiv.innerHTML = `
      <div class="stat-box">
        <div class="stat-label">${t('totalEmployees')}</div>
        <div class="stat-value">${totalEmployees}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">${t('totalPayslips')}</div>
        <div class="stat-value">${totalPayslips}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">${t('totalSalaries')}</div>
        <div class="stat-value">${totalSalariesPaid.toFixed(2)}€</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">${t('approvedLeaves')}</div>
        <div class="stat-value">${approvedLeaves} / ${totalLeaves}</div>
      </div>
    `;
  }

  generateSalaryReport() {
    const selectedPeriod = document.getElementById('reportPeriod').value;
    let filtered = this.payslips;
    if (selectedPeriod) filtered = filtered.filter(p => p.month === selectedPeriod);

    const reportDiv = document.getElementById('reportBySalary');

    if (filtered.length === 0) {
      reportDiv.innerHTML = `<p style="color: #999;">${t('noData')}</p>`;
      return;
    }

    let html = '<table class="report-table"><thead><tr>';
    html += `<th>${t('fullName')}</th><th>${t('period')}</th><th>${t('gross')}</th><th>${t('contributions')}</th><th>${t('taxes')}</th><th>${t('net')}</th>`;
    html += '</tr></thead><tbody>';

    filtered.forEach(payslip => {
      const emp = this.employees.find(e => e.id === payslip.employeeId);
      if (!emp) return;

      const calc = this.payrollManager.calculatePayroll(emp, payslip);
      const monthName = formatMonthYear(payslip.month);

      html += '<tr>';
      html += `<td>${this.security.escapeHTML(emp.name)}</td>`;
      html += `<td>${monthName}</td>`;
      html += `<td>${calc.grossSalary.toFixed(2)}€</td>`;
      html += `<td>${calc.cotisations.toFixed(2)}€</td>`;
      html += `<td>${calc.taxes.toFixed(2)}€</td>`;
      html += `<td><strong>${calc.netSalary.toFixed(2)}€</strong></td>`;
      html += '</tr>';
    });

    html += '</tbody></table>';
    reportDiv.innerHTML = html;
  }

  generateLeaveReport() {
    const reportDiv = document.getElementById('reportByLeaves');

    if (this.leaves.length === 0) {
      reportDiv.innerHTML = `<p style="color: #999;">${t('noLeave')}</p>`;
      return;
    }

    const leavesByEmployee = {};
    this.leaves.forEach(leave => {
      if (!leavesByEmployee[leave.employeeId]) {
        leavesByEmployee[leave.employeeId] = { annual: 0, sick: 0, unpaid: 0, total: 0 };
      }
      const days = leave.getDaysCount();
      leavesByEmployee[leave.employeeId][leave.type] += days;
      leavesByEmployee[leave.employeeId].total += days;
    });

    let html = '<table class="report-table"><thead><tr>';
    html += `<th>${t('fullName')}</th><th>${t('annualLeave')}</th><th>${t('sickLeave')}</th><th>${t('unpaidLeave')}</th><th>Total</th>`;
    html += '</tr></thead><tbody>';

    Object.keys(leavesByEmployee).forEach(empId => {
      const emp = this.employees.find(e => e.id == empId);
      if (!emp) return;

      const leaves = leavesByEmployee[empId];
      html += '<tr>';
      html += `<td>${this.security.escapeHTML(emp.name)}</td>`;
      html += `<td>${leaves.annual} ${t('days')}</td>`;
      html += `<td>${leaves.sick} ${t('days')}</td>`;
      html += `<td>${leaves.unpaid} ${t('days')}</td>`;
      html += `<td><strong>${leaves.total} ${t('days')}</strong></td>`;
      html += '</tr>';
    });

    html += '</tbody></table>';
    reportDiv.innerHTML = html;
  }

  updateReportPeriods() {
    const reportPeriodSelect = document.getElementById('reportPeriod');
    const periods = [...new Set(this.payslips.map(p => p.month))].sort().reverse();
    reportPeriodSelect.innerHTML = `<option value="">-- ${t('selectPeriod')} --</option>`;
    reportPeriodSelect.innerHTML += periods.map(period => {
      const monthName = formatMonthYear(period);
      return `<option value="${period}">${monthName}</option>`;
    }).join('');

    this.generateReports();
  }

  // ===== PARAMÈTRES =====
  handleSettingsForm(e) {
    e.preventDefault();
    this.validation.clearAllErrors();

    const name = document.getElementById('companyName').value;
    const address = document.getElementById('companyAddress').value;
    const city = document.getElementById('companyCity').value;
    const siret = document.getElementById('companySiret').value;
    const cotisationRate = parseFloat(document.getElementById('cotisationRate').value);
    const taxRate = parseFloat(document.getElementById('taxRate').value);
    const overtimeRate = parseFloat(document.getElementById('overtimeRate').value);

    // Validation inline
    let isValid = true;
    if (!this.validation.validateRequired('companyName', name)) isValid = false;
    if (!this.validation.validateRequired('companyAddress', address)) isValid = false;
    if (!this.validation.validateRequired('companyCity', city)) isValid = false;
    if (!this.validation.validateRequired('companySiret', siret)) isValid = false;
    if (!this.validation.validatePositiveNumber('cotisationRate', cotisationRate)) isValid = false;
    if (!this.validation.validatePositiveNumber('taxRate', taxRate)) isValid = false;
    if (!this.validation.validatePositiveNumber('overtimeRate', overtimeRate)) isValid = false;

    if (!isValid) return;

    // Sanitize inputs
    this.company.name = this.security.sanitizeInput(name);
    this.company.address = this.security.sanitizeInput(address);
    this.company.city = this.security.sanitizeInput(city);
    this.company.siret = this.security.sanitizeSIRET(siret);
    this.company.cotisationRate = this.security.sanitizeNumber(cotisationRate, 23);
    this.company.taxRate = this.security.sanitizeNumber(taxRate, 8);
    this.company.overtimeRate = this.security.sanitizeNumber(overtimeRate, 18);

    this.storage.save('company', this.company);
    this.validation.showSuccess('✅ ' + t('saveBtn') + ' !');
  }

  // ===== MISE À JOUR DES SÉLECTS =====
  updateSelects() {
    const payrollSelect = document.getElementById('payrollEmployee');
    const leaveSelect = document.getElementById('leaveEmployee');

    if (payrollSelect) {
      payrollSelect.innerHTML = `<option value="">-- ${t('selectEmployee')} --</option>`;
      payrollSelect.innerHTML += this.employees.map(emp => 
        `<option value="${emp.id}">${emp.name} (${emp.salary}€)</option>`
      ).join('');
    }

    if (leaveSelect) {
      leaveSelect.innerHTML = `<option value="">-- ${t('selectEmployee')} --</option>`;
      leaveSelect.innerHTML += this.employees.map(emp => 
        `<option value="${emp.id}">${emp.name}</option>`
      ).join('');
    }

    this.updateHistoryFilters();
  }

  // ===== RENDU INITIAL =====
  render() {
    this.renderEmployees();
    this.updateSelects();
    
    document.getElementById('companyName').value = this.company.name;
    document.getElementById('companyAddress').value = this.company.address;
    document.getElementById('companyCity').value = this.company.city;
    document.getElementById('companySiret').value = this.company.siret;
    document.getElementById('cotisationRate').value = this.company.cotisationRate;
    document.getElementById('taxRate').value = this.company.taxRate;
    document.getElementById('overtimeRate').value = this.company.overtimeRate;

    document.getElementById('payrollMonth').value = getCurrentMonth();

    this.renderLeaves();
    this.updateHistoryFilters();
    this.updateReportPeriods();
  }

  // ===== EXPORTS =====
  exportLastPayslipPDF() {
    if (!this.lastGeneratedPayslip || !this.lastGeneratedEmployee) {
      this.exportManager.showNotification('❌ Aucune fiche de paie à exporter', 'error');
      return;
    }
    this.exportManager.exportPayslipToPDF(this.lastGeneratedEmployee, this.lastGeneratedPayslip);
  }

  exportHistoryToExcel() {
    const periodFilter = document.getElementById('historyPeriod').value;
    this.exportManager.exportReportToExcel('salaries', periodFilter || null);
  }

  exportSalaryReportToExcel() {
    const period = document.getElementById('reportPeriod').value;
    this.exportManager.exportReportToExcel('salaries', period || null);
  }

  exportLeaveReportToExcel() {
    this.exportManager.exportReportToExcel('leaves');
  }

  exportEmployeesToExcel() {
    this.exportManager.exportReportToExcel('employees');
  }

  refresh() {
    this.renderUI();
    this.attachEvents();
    this.render();
  }
}

// ===== INITIALISATION =====
let app;
document.addEventListener('DOMContentLoaded', () => {
  app = new PayrollApp();
  window.app = app;
});
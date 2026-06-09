import { Payslip } from './models.js';
import { t } from './translations.js';

// ===== GESTION DES FICHES DE PAIE =====

class PayrollManager {
  constructor(app) {
    this.app = app;
  }

  generatePayslip(employeeId, month, days, overtimeHours, bonus, advance) {
    const employee = this.app.employees.find(emp => emp.id === employeeId);
    if (!employee) {
      this.app.validation.showError('⚠️ Employé non trouvé');
      return null;
    }

    // Sanitize numeric inputs
    const sanitizedData = {
      days: this.app.security.sanitizeNumber(days, 22),
      overtimeHours: this.app.security.sanitizeNumber(overtimeHours, 0),
      bonus: this.app.security.sanitizeNumber(bonus, 0),
      advance: this.app.security.sanitizeNumber(advance, 0)
    };

    const payslip = new Payslip(employeeId, month, sanitizedData.days, sanitizedData.overtimeHours, sanitizedData.bonus, sanitizedData.advance);
    this.app.payslips.push(payslip);
    this.app.storage.save('payslips', this.app.payslips);
    this.app.validation.showSuccess('✅ Fiche de paie ' + t('successAdd'));
    return payslip;
  }

  deletePayslip(id) {
    if (!this.app.validation.confirm('❓ ' + t('confirmDelete'))) return false;

    this.app.payslips = this.app.payslips.filter(p => p.id !== id);
    this.app.storage.save('payslips', this.app.payslips);
    this.app.validation.showSuccess('✅ Fiche de paie ' + t('successDelete'));
    return true;
  }

  calculatePayroll(employee, payslip) {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * this.app.company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const cotisations = grossSalary * (this.app.company.cotisationRate / 100);
    const taxes = grossSalary * (this.app.company.taxRate / 100);
    const netSalary = grossSalary - cotisations - taxes - payslip.advance;

    return {
      baseSalary: parseFloat(baseSalary.toFixed(2)),
      overtimePay: parseFloat(overtimePay.toFixed(2)),
      grossSalary: parseFloat(grossSalary.toFixed(2)),
      cotisations: parseFloat(cotisations.toFixed(2)),
      taxes: parseFloat(taxes.toFixed(2)),
      netSalary: parseFloat(netSalary.toFixed(2))
    };
  }

  getPayslip(id) {
    return this.app.payslips.find(p => p.id === id);
  }

  getPayslipsByEmployee(employeeId) {
    return this.app.payslips.filter(p => p.employeeId === employeeId);
  }

  getPayslipsByMonth(month) {
    return this.app.payslips.filter(p => p.month === month);
  }

  getAllPayslips() {
    return this.app.payslips;
  }
}

export { PayrollManager };
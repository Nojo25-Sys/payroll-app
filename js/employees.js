import { Employee } from './models.js';
import { t } from './translations.js';

// ===== GESTION DES EMPLOYÉS =====

class EmployeeManager {
  constructor(app) {
    this.app = app;
  }

  addEmployee(name, email, phone, position, salary, hireDate) {
    if (!name || !salary || salary <= 0) {
      this.app.validation.showError('⚠️ ' + t('errorFillRequired'));
      return false;
    }

    // Sanitize inputs
    const sanitizedData = {
      name: this.app.security.sanitizeInput(name),
      email: this.app.security.sanitizeEmail(email),
      phone: this.app.security.sanitizePhone(phone),
      position: this.app.security.sanitizeInput(position),
      salary: this.app.security.sanitizeNumber(salary),
      hireDate: this.app.security.sanitizeDate(hireDate)
    };

    const employee = new Employee(
      Date.now(),
      sanitizedData.name,
      sanitizedData.email,
      sanitizedData.phone,
      sanitizedData.position,
      sanitizedData.salary,
      sanitizedData.hireDate
    );

    this.app.employees.push(employee);
    this.app.storage.save('employees', this.app.employees);
    this.app.validation.showSuccess('✅ Employé ' + t('successAdd'));
    return true;
  }

  updateEmployee(id, name, email, phone, position, salary, hireDate) {
    const employee = this.app.employees.find(emp => emp.id === id);
    if (!employee) return false;

    if (!name || !salary || salary <= 0) {
      this.app.validation.showError('⚠️ ' + t('errorFillRequired'));
      return false;
    }

    // Sanitize inputs
    employee.name = this.app.security.sanitizeInput(name);
    employee.email = this.app.security.sanitizeEmail(email);
    employee.phone = this.app.security.sanitizePhone(phone);
    employee.position = this.app.security.sanitizeInput(position);
    employee.salary = this.app.security.sanitizeNumber(salary);
    employee.hireDate = this.app.security.sanitizeDate(hireDate);

    this.app.storage.save('employees', this.app.employees);
    this.app.validation.showSuccess('✅ Employé ' + t('successUpdate'));
    return true;
  }

  deleteEmployee(id) {
    if (!this.app.validation.confirm('❓ ' + t('confirmDelete'))) return false;

    this.app.employees = this.app.employees.filter(emp => emp.id !== id);
    this.app.storage.save('employees', this.app.employees);
    this.app.validation.showSuccess('✅ Employé ' + t('successDelete'));
    return true;
  }

  getEmployee(id) {
    return this.app.employees.find(emp => emp.id === id);
  }

  getAllEmployees() {
    return this.app.employees;
  }
}

export { EmployeeManager };
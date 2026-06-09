import { Employee, Payslip, Company } from '../js/models.js';

describe('Payroll Calculations', () => {
  let employee;
  let company;
  let payslip;

  beforeEach(() => {
    employee = new Employee(1, 'John Doe', 'john@example.com', '1234567890', 'Developer', 3000, '2024-01-01');
    company = new Company();
    payslip = new Payslip(1, '2024-01', 22, 0, 0, 0);
  });

  test('should calculate base salary correctly', () => {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    
    expect(salaryPerDay).toBeCloseTo(136.36, 2);
    expect(baseSalary).toBeCloseTo(3000, 2);
  });

  test('should calculate base salary with partial days', () => {
    payslip.days = 15;
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    
    expect(baseSalary).toBeCloseTo(2045.45, 2);
  });

  test('should calculate overtime pay correctly', () => {
    payslip.overtimeHours = 10;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    
    expect(overtimePay).toBe(180); // 10 * 18
  });

  test('should calculate gross salary correctly', () => {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    
    expect(grossSalary).toBeCloseTo(3000, 2);
  });

  test('should calculate gross salary with overtime and bonus', () => {
    payslip.overtimeHours = 5;
    payslip.bonus = 500;
    
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    
    expect(grossSalary).toBeCloseTo(3590, 2); // 3000 + 90 + 500
  });

  test('should calculate social contributions correctly', () => {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const cotisations = grossSalary * (company.cotisationRate / 100);
    
    expect(cotisations).toBeCloseTo(690, 2); // 3000 * 0.23
  });

  test('should calculate taxes correctly', () => {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const taxes = grossSalary * (company.taxRate / 100);
    
    expect(taxes).toBeCloseTo(240, 2); // 3000 * 0.08
  });

  test('should calculate net salary correctly', () => {
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const cotisations = grossSalary * (company.cotisationRate / 100);
    const taxes = grossSalary * (company.taxRate / 100);
    const netSalary = grossSalary - cotisations - taxes - payslip.advance;
    
    expect(netSalary).toBeCloseTo(2070, 2); // 3000 - 690 - 240
  });

  test('should calculate net salary with advance', () => {
    payslip.advance = 500;
    
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const cotisations = grossSalary * (company.cotisationRate / 100);
    const taxes = grossSalary * (company.taxRate / 100);
    const netSalary = grossSalary - cotisations - taxes - payslip.advance;
    
    expect(netSalary).toBeCloseTo(1570, 2); // 3000 - 690 - 240 - 500
  });

  test('should handle custom company rates', () => {
    company.cotisationRate = 25;
    company.taxRate = 10;
    
    const salaryPerDay = employee.salary / 22;
    const baseSalary = salaryPerDay * payslip.days;
    const overtimePay = payslip.overtimeHours * company.overtimeRate;
    const grossSalary = baseSalary + overtimePay + payslip.bonus;
    const cotisations = grossSalary * (company.cotisationRate / 100);
    const taxes = grossSalary * (company.taxRate / 100);
    const netSalary = grossSalary - cotisations - taxes - payslip.advance;
    
    expect(cotisations).toBeCloseTo(750, 2); // 3000 * 0.25
    expect(taxes).toBeCloseTo(300, 2); // 3000 * 0.10
    expect(netSalary).toBeCloseTo(1950, 2); // 3000 - 750 - 300
  });
});

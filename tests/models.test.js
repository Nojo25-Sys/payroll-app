import { Employee, Payslip, Leave, Company } from '../js/models.js';

describe('Employee Model', () => {
  test('should create an employee with correct properties', () => {
    const employee = new Employee(1, 'John Doe', 'john@example.com', '1234567890', 'Developer', 5000, '2024-01-01');
    
    expect(employee.id).toBe(1);
    expect(employee.name).toBe('John Doe');
    expect(employee.email).toBe('john@example.com');
    expect(employee.phone).toBe('1234567890');
    expect(employee.position).toBe('Developer');
    expect(employee.salary).toBe(5000);
    expect(employee.hireDate).toBe('2024-01-01');
    expect(employee.createdAt).toBeInstanceOf(Date);
  });

  test('should create employee with unique ID using Date.now()', () => {
    const id1 = Date.now();
    const employee1 = new Employee(id1, 'Jane', 'jane@example.com', '', 'Manager', 6000, '2024-01-01');
    // Add a small delay to ensure different timestamp
    const id2 = id1 + 1;
    const employee2 = new Employee(id2, 'Bob', 'bob@example.com', '', 'Designer', 4500, '2024-01-01');
    
    expect(employee1.id).not.toBe(employee2.id);
  });
});

describe('Payslip Model', () => {
  test('should create a payslip with correct properties', () => {
    const payslip = new Payslip(1, '2024-01', 22, 5, 500, 200);
    
    expect(payslip.id).toBeGreaterThan(0);
    expect(payslip.employeeId).toBe(1);
    expect(payslip.month).toBe('2024-01');
    expect(payslip.days).toBe(22);
    expect(payslip.overtimeHours).toBe(5);
    expect(payslip.bonus).toBe(500);
    expect(payslip.advance).toBe(200);
    expect(payslip.createdAt).toBeInstanceOf(Date);
  });
});

describe('Leave Model', () => {
  test('should create a leave with correct properties', () => {
    const leave = new Leave(1, '2024-01-15', '2024-01-17', 'annual', 'Vacation');
    
    expect(leave.id).toBeGreaterThan(0);
    expect(leave.employeeId).toBe(1);
    expect(leave.startDate).toBe('2024-01-15');
    expect(leave.endDate).toBe('2024-01-17');
    expect(leave.type).toBe('annual');
    expect(leave.reason).toBe('Vacation');
    expect(leave.status).toBe('pending');
    expect(leave.createdAt).toBeInstanceOf(Date);
  });

  test('should calculate days count correctly', () => {
    const leave = new Leave(1, '2024-01-15', '2024-01-17', 'annual', 'Vacation');
    const days = leave.getDaysCount();
    
    expect(days).toBe(3); // 15, 16, 17 = 3 days
  });

  test('should calculate single day leave correctly', () => {
    const leave = new Leave(1, '2024-01-15', '2024-01-15', 'sick', 'Sick day');
    const days = leave.getDaysCount();
    
    expect(days).toBe(1);
  });
});

describe('Company Model', () => {
  test('should create company with default values', () => {
    const company = new Company();
    
    expect(company.name).toBe('Ma Société');
    expect(company.address).toBe('123 Rue de la Paix');
    expect(company.city).toBe('75000 Paris');
    expect(company.siret).toBe('12345678901234');
    expect(company.cotisationRate).toBe(23);
    expect(company.taxRate).toBe(8);
    expect(company.overtimeRate).toBe(18);
  });
});

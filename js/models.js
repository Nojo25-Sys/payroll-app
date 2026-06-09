// ===== MODÈLES DE DONNÉES =====

class Employee {
  constructor(id, name, email, phone, position, salary, hireDate) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.position = position;
    this.salary = salary;
    this.hireDate = hireDate;
    this.createdAt = new Date();
  }
}

class Payslip {
  constructor(employeeId, month, days, overtimeHours, bonus, advance) {
    this.id = Date.now();
    this.employeeId = employeeId;
    this.month = month;
    this.days = days;
    this.overtimeHours = overtimeHours;
    this.bonus = bonus;
    this.advance = advance;
    this.createdAt = new Date();
  }
}

class Leave {
  constructor(employeeId, startDate, endDate, type, reason) {
    this.id = Date.now();
    this.employeeId = employeeId;
    this.startDate = startDate;
    this.endDate = endDate;
    this.type = type;
    this.reason = reason;
    this.status = 'pending';
    this.createdAt = new Date();
  }

  getDaysCount() {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  }
}

class Company {
  constructor() {
    this.name = 'Ma Société';
    this.address = '123 Rue de la Paix';
    this.city = '75000 Paris';
    this.siret = '12345678901234';
    this.cotisationRate = 23;
    this.taxRate = 8;
    this.overtimeRate = 18;
  }
}

export { Employee, Payslip, Leave, Company };
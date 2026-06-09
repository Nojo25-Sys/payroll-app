import { Leave } from './models.js';
import { t } from './translations.js';

// ===== GESTION DES CONGÉS =====

class LeaveManager {
  constructor(app) {
    this.app = app;
  }

  addLeave(employeeId, startDate, endDate, type, reason) {
    if (!employeeId || !startDate || !endDate) {
      this.app.validation.showError('⚠️ ' + t('errorFillRequired'));
      return false;
    }

    if (startDate > endDate) {
      this.app.validation.showError('⚠️ ' + t('errorStartBeforeEnd'));
      return false;
    }

    // Sanitize inputs
    const sanitizedReason = this.app.security.sanitizeInput(reason);
    const sanitizedStartDate = this.app.security.sanitizeDate(startDate);
    const sanitizedEndDate = this.app.security.sanitizeDate(endDate);

    const leave = new Leave(employeeId, sanitizedStartDate, sanitizedEndDate, type, sanitizedReason);
    this.app.leaves.push(leave);
    this.app.storage.save('leaves', this.app.leaves);
    this.app.validation.showSuccess('✅ Demande de congé ' + t('successAdd'));
    return true;
  }

  deleteLeave(id) {
    if (!this.app.validation.confirm('❓ ' + t('confirmDelete'))) return false;

    this.app.leaves = this.app.leaves.filter(l => l.id !== id);
    this.app.storage.save('leaves', this.app.leaves);
    this.app.validation.showSuccess('✅ Congé ' + t('successDelete'));
    return true;
  }

  approveLeave(id) {
    const leave = this.app.leaves.find(l => l.id === id);
    if (!leave) return false;

    leave.status = 'approved';
    this.app.storage.save('leaves', this.app.leaves);
    this.app.validation.showSuccess('✅ Congé ' + t('successApprove'));
    return true;
  }

  getLeave(id) {
    return this.ensureLeaveInstance(this.app.leaves.find(l => l.id === id));
  }

  getLeavesByEmployee(employeeId) {
    return this.app.leaves.filter(l => l.employeeId === employeeId).map(l => this.ensureLeaveInstance(l));
  }

  getAllLeaves() {
    return this.app.leaves.map(l => this.ensureLeaveInstance(l));
  }

  getApprovedLeaves() {
    return this.app.leaves.filter(l => l.status === 'approved').map(l => this.ensureLeaveInstance(l));
  }

  ensureLeaveInstance(leave) {
    if (!leave) return null;
    if (typeof leave.getDaysCount === 'function') {
      return leave; // C'est déjà une instance
    }
    // Recréer l'instance
    const newLeave = new Leave(leave.employeeId, leave.startDate, leave.endDate, leave.type, leave.reason);
    newLeave.id = leave.id;
    newLeave.status = leave.status;
    newLeave.createdAt = leave.createdAt;
    return newLeave;
  }
}

export { LeaveManager };
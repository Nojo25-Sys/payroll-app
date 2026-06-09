import html2pdf from 'html2pdf.js';
import * as XLSX from 'xlsx';
import { t } from './translations.js';

// ===== GESTION DES EXPORTS =====

class ExportManager {
  constructor(app) {
    this.app = app;
  }

  // Export PDF d'une fiche de paie
  exportPayslipToPDF(employee, payslip) {
    const calc = this.app.payrollManager.calculatePayroll(employee, payslip);
    const monthName = this.formatMonthYear(payslip.month);

    const payslipElement = this.createPayslipElement(employee, payslip, calc, monthName);
    
    const opt = {
      margin: 10,
      filename: `fiche_paie_${employee.name.replace(/\s+/g, '_')}_${payslip.month}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(payslipElement).save().then(() => {
      this.showNotification('✅ ' + t('pdfExportSuccess'), 'success');
    }).catch(err => {
      console.error('Erreur export PDF:', err);
      this.showNotification('❌ ' + t('pdfExportError'), 'error');
    });
  }

  createPayslipElement(employee, payslip, calc, monthName) {
    const div = document.createElement('div');
    div.style.cssText = `
      font-family: Arial, sans-serif;
      padding: 20px;
      max-width: 700px;
      margin: 0 auto;
      background: white;
    `;
    
    div.innerHTML = `
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">
        <h1 style="margin: 0; color: #333;">${this.app.company.name}</h1>
        <p style="margin: 5px 0; color: #666;">${this.app.company.address} - ${this.app.company.city}</p>
        <p style="margin: 5px 0; color: #666;">SIRET: ${this.app.company.siret}</p>
      </div>

      <div style="text-align: center; font-weight: bold; margin: 20px 0; font-size: 16px; color: #333;">
        FICHE DE PAIE - ${monthName.toUpperCase()}
      </div>

      <div style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 5px;">
        <div style="font-weight: bold; margin-bottom: 10px; color: #333;">INFORMATIONS EMPLOYÉ</div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Nom:</span>
          <span style="font-weight: 500;">${employee.name}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Poste:</span>
          <span style="font-weight: 500;">${employee.position}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Période:</span>
          <span style="font-weight: 500;">${payslip.days} jours en ${monthName}</span>
        </div>
      </div>

      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px;">
        <div style="font-weight: bold; margin-bottom: 10px; color: #333;">RÉMUNÉRATIONS</div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Salaire de base (${payslip.days} jours):</span>
          <span style="font-weight: 500;">${calc.baseSalary.toFixed(2)}€</span>
        </div>
        ${payslip.overtimeHours > 0 ? `
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Heures supplémentaires (${payslip.overtimeHours}h):</span>
          <span style="font-weight: 500;">${calc.overtimePay.toFixed(2)}€</span>
        </div>
        ` : ''}
        ${payslip.bonus > 0 ? `
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Primes:</span>
          <span style="font-weight: 500;">${payslip.bonus.toFixed(2)}€</span>
        </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; margin: 15px 0 5px 0; padding-top: 10px; border-top: 2px solid #333; font-weight: bold; font-size: 14px;">
          <span style="color: #333;">SALAIRE BRUT:</span>
          <span style="color: #10b981;">${calc.grossSalary.toFixed(2)}€</span>
        </div>
      </div>

      <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; border-radius: 5px;">
        <div style="font-weight: bold; margin-bottom: 10px; color: #333;">DÉDUCTIONS</div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Cotisations sociales (${this.app.company.cotisationRate}%):</span>
          <span style="font-weight: 500; color: #e74c3c;">-${calc.cotisations.toFixed(2)}€</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Taxes professionnelles (${this.app.company.taxRate}%):</span>
          <span style="font-weight: 500; color: #e74c3c;">-${calc.taxes.toFixed(2)}€</span>
        </div>
        ${payslip.advance > 0 ? `
        <div style="display: flex; justify-content: space-between; margin: 5px 0;">
          <span style="color: #666;">Avance sur salaire:</span>
          <span style="font-weight: 500; color: #e74c3c;">-${payslip.advance.toFixed(2)}€</span>
        </div>
        ` : ''}
      </div>

      <div style="padding: 20px; background: #10b981; color: white; border-radius: 5px; text-align: center;">
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px;">
          <span>SALAIRE NET À PAYER:</span>
          <span>${calc.netSalary.toFixed(2)}€</span>
        </div>
      </div>

      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; text-align: center;">
        Fiche de paie générée le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}
      </div>
    `;

    return div;
  }

  // Export Excel des rapports
  exportReportToExcel(reportType, period = null) {
    let data = [];
    let filename = '';

    switch (reportType) {
      case 'salaries':
        data = this.prepareSalaryReportData(period);
        filename = period ? `rapport_salaires_${period}.xlsx` : 'rapport_salaires.xlsx';
        break;
      case 'leaves':
        data = this.prepareLeaveReportData();
        filename = 'rapport_conges.xlsx';
        break;
      case 'employees':
        data = this.prepareEmployeeReportData();
        filename = 'liste_employes.xlsx';
        break;
      default:
        this.showNotification('❌ Type de rapport invalide', 'error');
        return;
    }

    if (data.length === 0) {
      this.showNotification('❌ Aucune donnée à exporter', 'error');
      return;
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rapport');

    XLSX.writeFile(wb, filename).then(() => {
      this.showNotification('✅ ' + t('excelExportSuccess'), 'success');
    }).catch(err => {
      console.error('Erreur export Excel:', err);
      this.showNotification('❌ ' + t('excelExportError'), 'error');
    });
  }

  prepareSalaryReportData(period) {
    let filtered = this.app.payslips;
    if (period) filtered = filtered.filter(p => p.month === period);

    return filtered.map(payslip => {
      const emp = this.app.employees.find(e => e.id === payslip.employeeId);
      if (!emp) return null;

      const calc = this.app.payrollManager.calculatePayroll(emp, payslip);
      const monthName = this.formatMonthYear(payslip.month);

      return {
        'Employé': emp.name,
        'Poste': emp.position,
        'Période': monthName,
        'Jours travaillés': payslip.days,
        'Heures sup': payslip.overtimeHours,
        'Primes': payslip.bonus,
        'Avances': payslip.advance,
        'Salaire brut': calc.grossSalary,
        'Cotisations': calc.cotisations,
        'Taxes': calc.taxes,
        'Salaire net': calc.netSalary
      };
    }).filter(item => item !== null);
  }

  prepareLeaveReportData() {
    const leaveTypes = {
      'annual': 'Congé annuel',
      'sick': 'Arrêt maladie',
      'unpaid': 'Sans solde'
    };

    const statusLabels = {
      'pending': 'En attente',
      'approved': 'Approuvé',
      'rejected': 'Rejeté'
    };

    return this.app.leaves.map(leave => {
      const emp = this.app.employees.find(e => e.id === leave.employeeId);
      if (!emp) return null;

      return {
        'Employé': emp.name,
        'Poste': emp.position,
        'Type de congé': leaveTypes[leave.type] || leave.type,
        'Date début': leave.startDate,
        'Date fin': leave.endDate,
        'Nombre de jours': leave.getDaysCount(),
        'Motif': leave.reason || '-',
        'Statut': statusLabels[leave.status] || leave.status,
        'Date demande': new Date(leave.createdAt).toLocaleDateString('fr-FR')
      };
    }).filter(item => item !== null);
  }

  prepareEmployeeReportData() {
    return this.app.employees.map(emp => {
      const payslips = this.app.payrollManager.getPayslipsByEmployee(emp.id);
      const leaves = this.app.leaveManager.getLeavesByEmployee(emp.id);
      const approvedLeaves = leaves.filter(l => l.status === 'approved');

      return {
        'ID': emp.id,
        'Nom': emp.name,
        'Email': emp.email,
        'Téléphone': emp.phone,
        'Poste': emp.position,
        'Salaire mensuel': emp.salary,
        'Date embauche': emp.hireDate,
        'Nombre de fiches': payslips.length,
        'Congés approuvés': approvedLeaves.length
      };
    });
  }

  formatMonthYear(monthStr) {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  }

  showNotification(message, type = 'info') {
    // Créer ou mettre à jour le conteneur de notifications
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        display: flex;
        flex-direction: column;
        gap: 10px;
      `;
      document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    const bgColor = type === 'success' ? '#10b981' : type === 'error' ? '#e74c3c' : '#3b82f6';
    
    notification.style.cssText = `
      padding: 15px 20px;
      background: ${bgColor};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      animation: slideIn 0.3s ease-out;
      min-width: 250px;
      font-weight: 500;
    `;

    notification.textContent = message;
    container.appendChild(notification);

    // Auto-remove après 3 secondes
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Ajouter les animations CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

export { ExportManager };

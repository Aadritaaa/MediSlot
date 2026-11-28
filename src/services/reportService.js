// src/services/reportService.js — High-performance SQL Aggregated Reporting
class ReportService {
  /**
   * @param {import('better-sqlite3').Database} db
   */
  constructor(db) {
    this.db = db;
  }

  getRevenueSummary() {
    const row = this.db.prepare(`
      SELECT 
        COUNT(id) as total_invoices,
        COALESCE(SUM(CASE WHEN status = 'PAID' THEN total ELSE 0 END), 0) as paid_revenue,
        COALESCE(SUM(CASE WHEN status = 'PENDING' THEN total ELSE 0 END), 0) as pending_revenue
      FROM invoices
    `).get();

    return {
      totalInvoices: row.total_invoices,
      paidRevenue: Number(row.paid_revenue.toFixed(2)),
      pendingRevenue: Number(row.pending_revenue.toFixed(2)),
    };
  }

  getDoctorAppointmentsReport() {
    return this.db.prepare(`
      SELECT d.id, d.name, d.specialization, COUNT(a.id) as appointment_count
      FROM doctors d
      LEFT JOIN appointments a ON d.id = a.doctor_id
      GROUP BY d.id
      ORDER BY appointment_count DESC
    `).all();
  }
}

module.exports = ReportService;

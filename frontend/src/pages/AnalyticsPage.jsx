import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { issueService } from '../services/issueService';

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    Promise.all([adminService.getDashboardAnalytics(), issueService.getAll()])
      .then(([s, i]) => {
        setStats(s);
        setIssues(i);
      });
  }, []);

  const exportCsv = () => {
    const headers = ['ID', 'Title', 'Priority', 'Status', 'Category', 'Department', 'Reporter', 'Assignee', 'Created At', 'Resolved At'];
    const rows = issues.map((i) => [
      i.id,
      `"${(i.title || '').replace(/"/g, '""')}"`,
      i.priority,
      i.status,
      `"${i.categoryName || ''}"`,
      `"${i.departmentName || ''}"`,
      `"${i.createdByName || ''}"`,
      `"${i.assignedToName || 'Unassigned'}"`,
      i.createdAt,
      i.resolvedAt || '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'issue-tracker-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!stats) return <div className="container py-5 text-center"><div className="spinner-border text-primary" /></div>;

  const renderBreakdown = (title, mapData, color = 'bg-primary') => (
    <div className="card shadow-sm border-0 p-3 h-100">
      <h6 className="fw-bold mb-3">{title}</h6>
      {Object.entries(mapData || {}).map(([key, val]) => {
        const pct = stats.totalIssues ? Math.round((val / stats.totalIssues) * 100) : 0;
        return (
          <div key={key} className="mb-2">
            <div className="d-flex justify-content-between small mb-1">
              <span>{key.replace('_', ' ')}</span>
              <span className="fw-semibold">{val} ({pct}%)</span>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div className={`progress-bar ${color}`} style={{ width: `${pct}%` }}></div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-0">Reports &amp; Analytics</h3>
          <small className="text-muted">Organization-wide resolution performance</small>
        </div>
        <button className="btn btn-success" onClick={exportCsv}>
          <i className="bi bi-file-earmark-spreadsheet me-1"></i>Export CSV Report
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3"><div className="card shadow-sm border-0 p-3"><small className="text-muted">Total Reported</small><div className="fs-2 fw-bold">{stats.totalIssues}</div></div></div>
        <div className="col-md-3"><div className="card shadow-sm border-0 p-3"><small className="text-muted">Open + Reopened</small><div className="fs-2 fw-bold text-danger">{stats.openCount + stats.reopenedCount}</div></div></div>
        <div className="col-md-3"><div className="card shadow-sm border-0 p-3"><small className="text-muted">Resolved + Closed</small><div className="fs-2 fw-bold text-success">{stats.resolvedCount + stats.closedCount}</div></div></div>
        <div className="col-md-3"><div className="card shadow-sm border-0 p-3"><small className="text-muted">Avg Resolution Time</small><div className="fs-2 fw-bold text-primary">{stats.avgResolutionHours} hrs</div></div></div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6">{renderBreakdown('Issues by Status', stats.byStatus, 'bg-primary')}</div>
        <div className="col-md-6">{renderBreakdown('Issues by Priority', stats.byPriority, 'bg-warning')}</div>
        <div className="col-md-6">{renderBreakdown('Issues by Category', stats.byCategory, 'bg-info')}</div>
        <div className="col-md-6">{renderBreakdown('Issues by Department', stats.byDepartment, 'bg-success')}</div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3"><h6 className="fw-bold mb-0">Developer Performance &amp; Workload</h6></div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light small">
              <tr>
                <th>Developer</th>
                <th>Email</th>
                <th>Active Tickets</th>
                <th>Resolved / Closed</th>
                <th>Total Assigned</th>
                <th>Resolution Rate</th>
              </tr>
            </thead>
            <tbody>
              {stats.developerWorkload.map((d) => {
                const rate = d.totalAssigned ? Math.round((d.resolvedCount / d.totalAssigned) * 100) : 0;
                return (
                  <tr key={d.developerId}>
                    <td className="fw-semibold">{d.developerName}</td>
                    <td className="small text-muted">{d.email}</td>
                    <td><span className="badge bg-warning text-dark">{d.activeCount}</span></td>
                    <td><span className="badge bg-success">{d.resolvedCount}</span></td>
                    <td>{d.totalAssigned}</td>
                    <td style={{ minWidth: '140px' }}>
                      <div className="d-flex align-items-center gap-2">
                        <div className="progress flex-grow-1" style={{ height: '8px' }}>
                          <div className="progress-bar bg-success" style={{ width: `${rate}%` }}></div>
                        </div>
                        <small>{rate}%</small>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
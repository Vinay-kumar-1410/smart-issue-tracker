import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { adminService } from '../services/adminService';
import { issueService } from '../services/issueService';
import { PriorityBadge, StatusBadge } from '../components/Badges';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([adminService.getDashboardAnalytics(), issueService.getAll()])
      .then(([analyticsData, issuesData]) => {
        setStats(analyticsData);
        setRecentIssues(issuesData.slice(0, 5));
      })
      .catch(() => setError('Could not load dashboard data.'));
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Welcome, {user?.fullName}</h3>
          <p className="text-muted mb-0">
            Role: <span className="badge bg-dark">{user?.role}</span>
            {user?.departmentName && <span className="ms-2">• {user.departmentName}</span>}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/issues" className="btn btn-primary">
            <i className="bi bi-list-task me-1"></i>
            {user?.role === 'DEVELOPER' ? 'My Assigned Issues' : 'Manage Issues'}
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/analytics" className="btn btn-outline-dark">
              <i className="bi bi-bar-chart-line me-1"></i>Full Reports
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <>
          <div className="row g-3 mb-4">
            {[
              { label: 'Total Issues', value: stats.totalIssues, color: 'dark', icon: 'bi-collection' },
              { label: 'Open / Reopened', value: stats.openCount + stats.reopenedCount, color: 'primary', icon: 'bi-exclamation-circle' },
              { label: 'Assigned / In Progress', value: stats.assignedCount + stats.inProgressCount, color: 'warning', icon: 'bi-gear' },
              { label: 'Resolved / Closed', value: stats.resolvedCount + stats.closedCount, color: 'success', icon: 'bi-check2-circle' },
            ].map((card) => (
              <div className="col-sm-6 col-lg-3" key={card.label}>
                <div className="card stat-card shadow-sm p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-muted small fw-semibold">{card.label}</span>
                    <i className={`bi ${card.icon} text-${card.color} fs-5`}></i>
                  </div>
                  <div className={`fs-2 fw-bold text-${card.color} mt-1`}>{card.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4">
            <div className="col-lg-8">
              <div className="card shadow-sm border-0">
                <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
                  <h6 className="fw-bold mb-0">Recent Issues</h6>
                  <Link to="/issues" className="small text-decoration-none">View All →</Link>
                </div>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light small">
                      <tr>
                        <th>#</th>
                        <th>Title</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentIssues.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center text-muted py-4">
                            No issues yet. Click <strong>Manage Issues</strong> to create or view tickets.
                          </td>
                        </tr>
                      ) : (
                        recentIssues.map((issue) => (
                          <tr key={issue.id}>
                            <td className="text-muted">#{issue.id}</td>
                            <td>
                              <Link to={`/issues/${issue.id}`} className="fw-semibold text-decoration-none">
                                {issue.title}
                              </Link>
                              <div className="small text-muted">{issue.categoryName}</div>
                            </td>
                            <td><PriorityBadge priority={issue.priority} /></td>
                            <td><StatusBadge status={issue.status} /></td>
                            <td className="small text-muted">{new Date(issue.updatedAt).toLocaleDateString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card shadow-sm border-0 mb-3">
                <div className="card-header bg-white py-3">
                  <h6 className="fw-bold mb-0">Resolution Speed &amp; Priority</h6>
                </div>
                <div className="card-body">
                  <div className="p-3 bg-light rounded mb-3 text-center">
                    <div className="small text-muted">Average Resolution Time</div>
                    <div className="fs-3 fw-bold text-primary">{stats.avgResolutionHours} hrs</div>
                  </div>
                  {Object.entries(stats.byPriority || {}).map(([prio, count]) => {
                    const pct = stats.totalIssues ? Math.round((count / stats.totalIssues) * 100) : 0;
                    return (
                      <div key={prio} className="mb-2">
                        <div className="d-flex justify-content-between small mb-1">
                          <span>{prio}</span>
                          <span className="fw-semibold">{count}</span>
                        </div>
                        <div className="progress" style={{ height: '6px' }}>
                          <div className="progress-bar" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {user?.role === 'ADMIN' && stats.developerWorkload?.length > 0 && (
                <div className="card shadow-sm border-0">
                  <div className="card-header bg-white py-3">
                    <h6 className="fw-bold mb-0">Developer Workload</h6>
                  </div>
                  <ul className="list-group list-group-flush">
                    {stats.developerWorkload.map((d) => (
                      <li key={d.developerId} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-semibold small">{d.developerName}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>{d.resolvedCount} resolved</div>
                        </div>
                        <span className="badge bg-warning text-dark">{d.activeCount} active</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
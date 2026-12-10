import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { issueService } from '../services/issueService';
import { adminService } from '../services/adminService';
import { PriorityBadge, StatusBadge } from '../components/Badges';

export default function IssuesPage() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ keyword: '', status: '', priority: '', categoryId: '', departmentId: '' });

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', categoryId: '', departmentId: '' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadIssues = useCallback(async () => {
    setLoading(true);
    try {
      const data = await issueService.getAll(filters);
      setIssues(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    Promise.all([adminService.getCategories(), adminService.getDepartments()])
      .then(([cats, depts]) => {
        setCategories(cats);
        setDepartments(depts);
        if (cats.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: String(cats[0].id) }));
        }
      });
  }, []);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await issueService.create({
        ...form,
        categoryId: Number(form.categoryId),
        departmentId: form.departmentId ? Number(form.departmentId) : null,
      });
      if (file) {
        await issueService.uploadAttachment(created.id, file);
      }
      setShowModal(false);
      setForm({
        title: '',
        description: '',
        priority: 'MEDIUM',
        categoryId: categories[0] ? String(categories[0].id) : '',
        departmentId: '',
      });
      setFile(null);
      loadIssues();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create issue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="fw-bold mb-0">
            {user?.role === 'ADMIN' ? 'All Organization Issues' : user?.role === 'DEVELOPER' ? 'My Assigned Issues' : 'My Reported Issues'}
          </h3>
          <small className="text-muted">{issues.length} issue(s) found</small>
        </div>
        {(user?.role === 'EMPLOYEE' || user?.role === 'ADMIN') && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="bi bi-plus-circle me-1"></i>Report New Issue
          </button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="card shadow-sm border-0 p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search title or description..."
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Statuses</option>
              {['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
              <option value="">All Priorities</option>
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={filters.departmentId} onChange={(e) => setFilters({ ...filters, departmentId: e.target.value })}>
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-1 d-grid">
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setFilters({ keyword: '', status: '', priority: '', categoryId: '', departmentId: '' })}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Issues Table */}
      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small">
              <tr>
                <th>ID</th>
                <th>Title &amp; Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Reporter</th>
                <th>Assigned To</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="text-center py-4">Loading issues...</td></tr>
              ) : issues.length === 0 ? (
                <tr><td colSpan="8" className="text-center text-muted py-4">No matching issues found.</td></tr>
              ) : (
                issues.map((issue) => (
                  <tr key={issue.id}>
                    <td className="text-muted fw-semibold">#{issue.id}</td>
                    <td>
                      <Link to={`/issues/${issue.id}`} className="fw-semibold text-decoration-none">{issue.title}</Link>
                      <div className="small text-muted">
                        {issue.categoryName} {issue.departmentName ? `• ${issue.departmentName}` : ''}
                      </div>
                    </td>
                    <td><PriorityBadge priority={issue.priority} /></td>
                    <td><StatusBadge status={issue.status} /></td>
                    <td className="small">{issue.createdByName}</td>
                    <td className="small">{issue.assignedToName || <span className="text-muted">Unassigned</span>}</td>
                    <td className="small text-muted">{new Date(issue.createdAt).toLocaleDateString()}</td>
                    <td className="text-end">
                      <Link to={`/issues/${issue.id}`} className="btn btn-sm btn-outline-primary">Open</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Issue Modal */}
      {showModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Report a Technical Issue</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger py-2 small">{error}</div>}
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Issue Title</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Payroll portal returns 500 error on download"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Priority</label>
                      <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                        {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Category</label>
                      <select className="form-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-semibold">Target Department</label>
                      <select className="form-select" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                        <option value="">My Department (Auto)</option>
                        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Detailed Description</label>
                    <textarea
                      rows="4"
                      className="form-control"
                      placeholder="Describe steps to reproduce, error messages, or urgency..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small fw-semibold">Attachment (Optional screenshot / log / PDF)</label>
                    <input type="file" className="form-control" onChange={(e) => setFile(e.target.files[0] || null)} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Issue'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
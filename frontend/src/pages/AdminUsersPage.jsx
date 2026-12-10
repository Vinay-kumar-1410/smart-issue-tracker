import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'DEVELOPER', departmentId: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const [u, d] = await Promise.all([adminService.getUsers(), adminService.getDepartments()]);
    setUsers(u);
    setDepartments(d);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      await adminService.createUser({
        ...form,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
      });
      setForm({ fullName: '', email: '', password: '', role: 'DEVELOPER', departmentId: '' });
      setMsg('User created successfully.');
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Could not create user.');
    }
  };

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4">User &amp; Support Team Management</h3>

      {msg && <div className="alert alert-success py-2 small">{msg}</div>}
      {err && <div className="alert alert-danger py-2 small">{err}</div>}

      <div className="card shadow-sm border-0 p-3 mb-4">
        <h6 className="fw-bold mb-3">Create New User / Developer</h6>
        <form onSubmit={handleCreate} className="row g-2">
          <div className="col-md-2">
            <input className="form-control form-control-sm" placeholder="Full Name" value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <input type="email" className="form-control form-control-sm" placeholder="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <input type="password" className="form-control form-control-sm" placeholder="Password (6+)" minLength={6}
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="DEVELOPER">DEVELOPER</option>
              <option value="EMPLOYEE">EMPLOYEE</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">No Dept</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-1 d-grid">
            <button className="btn btn-primary btn-sm">Add</button>
          </div>
        </form>
      </div>

      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light small">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Workload</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td className="fw-semibold">{u.fullName}</td>
                  <td className="small">{u.email}</td>
                  <td className="small">{u.departmentName || '-'}</td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      style={{ width: '130px' }}
                      value={u.role}
                      onChange={(e) => adminService.updateUserRole(u.id, e.target.value).then(load)}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="DEVELOPER">DEVELOPER</option>
                      <option value="EMPLOYEE">EMPLOYEE</option>
                    </select>
                  </td>
                  <td className="small">{u.role === 'DEVELOPER' ? `${u.activeAssignedIssues} active` : '-'}</td>
                  <td>
                    <span className={`badge ${u.active ? 'bg-success' : 'bg-secondary'}`}>
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.active ? 'btn-outline-danger' : 'btn-outline-success'}`}
                      onClick={() => adminService.toggleUserActive(u.id).then(load)}
                    >
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
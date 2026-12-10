import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';

export default function AdminSetupPage() {
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const load = async () => {
    const [d, c] = await Promise.all([adminService.getDepartments(), adminService.getCategories()]);
    setDepartments(d);
    setCategories(c);
  };

  useEffect(() => {
    load();
  }, []);

  const addDept = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminService.createDepartment(deptForm);
      setDeptForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add department.');
    }
  };

  const addCat = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminService.createCategory(catForm);
      setCatForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category.');
    }
  };

  const removeItem = async (fn) => {
    setError('');
    try {
      await fn();
      load();
    } catch {
      setError('Cannot delete item because it is already linked to existing issues or users.');
    }
  };

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4">Departments &amp; Issue Categories</h3>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card shadow-sm border-0 p-3">
            <h5 className="fw-bold mb-3">Departments</h5>
            <form onSubmit={addDept} className="row g-2 mb-3">
              <div className="col-5">
                <input className="form-control form-control-sm" placeholder="Department name"
                  value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} required />
              </div>
              <div className="col-5">
                <input className="form-control form-control-sm" placeholder="Description"
                  value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} />
              </div>
              <div className="col-2 d-grid"><button className="btn btn-primary btn-sm">Add</button></div>
            </form>
            <ul className="list-group list-group-flush">
              {departments.map((d) => (
                <li key={d.id} className="list-group-item d-flex justify-content-between align-items-center px-0">
                  <div>
                    <div className="fw-semibold small">{d.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{d.description}</div>
                  </div>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(() => adminService.deleteDepartment(d.id))}>
                    <i className="bi bi-trash"></i>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm border-0 p-3">
            <h5 className="fw-bold mb-3">Issue Categories</h5>
            <form onSubmit={addCat} className="row g-2 mb-3">
              <div className="col-5">
                <input className="form-control form-control-sm" placeholder="Category name"
                  value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
              </div>
              <div className="col-5">
                <input className="form-control form-control-sm" placeholder="Description"
                  value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              </div>
              <div className="col-2 d-grid"><button className="btn btn-primary btn-sm">Add</button></div>
            </form>
            <ul className="list-group list-group-flush">
              {categories.map((c) => (
                <li key={c.id} className="list-group-item d-flex justify-content-between align-items-center px-0">
                  <div>
                    <div className="fw-semibold small">{c.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{c.description}</div>
                  </div>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => removeItem(() => adminService.deleteCategory(c.id))}>
                    <i className="bi bi-trash"></i>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@1234');
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100 py-4">
      <div className="card shadow auth-card p-4">
        <div className="text-center mb-4">
          <i className="bi bi-shield-check text-primary fs-1"></i>
          <h4 className="fw-bold mt-2 mb-1">Smart Issue Tracker</h4>
          <p className="text-muted small mb-0">Sign in to report, track, and resolve issues</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button className="btn btn-primary w-100 fw-semibold" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <p className="text-muted small text-center mb-2">Quick Fill Demo Accounts (Password: Demo@1234)</p>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => fillDemo('admin@issuetracker.com')}>Admin</button>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => fillDemo('dev@issuetracker.com')}>Developer</button>
            <button type="button" className="btn btn-outline-success btn-sm" onClick={() => fillDemo('employee@issuetracker.com')}>Employee</button>
          </div>
        </div>

        <div className="text-center mt-3 small">
          New employee? <Link to="/register" className="text-decoration-none fw-semibold">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
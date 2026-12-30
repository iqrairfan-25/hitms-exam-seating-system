import React, { useState } from 'react';
import { seatingApi, setAdminToken } from '../api/seatingApi';

export default function AdminLoginGate({ onAuthenticated, expiredNotice }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await seatingApi.loginAdmin(username.trim(), password);
      setAdminToken(res.token);
      onAuthenticated({
        username: res.username,
        role: res.role || 'ADMIN',
        idleTimeoutSeconds: res.idleTimeoutSeconds || 900
      });
    } catch (err) {
      if (err.status === 401) {
        setError(err.message || 'Invalid admin username or password.');
      } else {
        setError(
          'Cannot reach backend at http://localhost:8080. Start the server with .\\mvnw.cmd spring-boot:run and try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-gate">
      <div className="auth-grid" aria-hidden="true" />

      <div className="auth-card">
        <div className="auth-card-header">
          <div className="brand-icon-box mx-auto mb-3" style={{ width: 54, height: 54, fontSize: '1.45rem' }}>
            <i className="bi bi-shield-lock-fill" />
          </div>
          <div
            className="font-mono text-uppercase mb-2"
            style={{ fontSize: '0.7rem', letterSpacing: '0.16em', color: '#f6d586' }}
          >
            HITMS Examination Seating
          </div>
          <h1 className="font-display fw-bold text-white fs-3 mb-1">Admin Authorization</h1>
          <p className="small mb-0" style={{ color: 'rgba(203, 213, 225, 0.85)' }}>
            Sign in to unlock the console (auto-locks after 15 min idle)
          </p>
        </div>

        <div className="auth-card-body">
          {expiredNotice && (
            <div className="alert alert-warning py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
              <i className="bi bi-clock-history flex-shrink-0" />
              <span>Locked after 15 minutes of inactivity. Please sign in again.</span>
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
              <i className="bi bi-exclamation-octagon-fill flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="adminUser" className="form-label small fw-semibold">
                Admin Username
              </label>
              <div className="input-group">
                <span className="input-group-text" style={{ background: 'var(--surface-2)', borderColor: 'var(--line-strong)' }}>
                  <i className="bi bi-person-badge text-teal" />
                </span>
                <input
                  id="adminUser"
                  type="text"
                  className="form-control"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminPass" className="form-label small fw-semibold">
                Password
              </label>
              <div className="input-group">
                <span className="input-group-text" style={{ background: 'var(--surface-2)', borderColor: 'var(--line-strong)' }}>
                  <i className="bi bi-key-fill text-teal" />
                </span>
                <input
                  id="adminPass"
                  type={showPass ? 'text' : 'password'}
                  className="form-control"
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  style={{ borderColor: 'var(--line-strong)' }}
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-teal py-2 mt-1 fw-bold" disabled={loading}>
              {loading ? (
                <>Verifying...</>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" />
                  Unlock Console
                </>
              )}
            </button>
          </form>

          
        </div>
      </div>
    </div>
  );
}

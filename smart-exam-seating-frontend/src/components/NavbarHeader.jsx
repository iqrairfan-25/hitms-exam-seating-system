import React from 'react';

export default function NavbarHeader({ isOnline, onRefresh, onValidate, validating }) {
  return (
    <header className="border-bottom" style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="container-xl py-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="brand-icon-box" aria-hidden="true">
            <i className="bi bi-mortarboard-fill" />
          </div>
          <div>
            <div className="fw-bold fs-5 lh-sm">HITMS Examination Seating System</div>
            <div className="small text-muted-slate">
              Administrator Control Console · Data Structures Lab
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className={`live-pill ${isOnline ? 'online' : 'offline'}`}>
            <span className="live-dot" />
            {isOnline ? 'Live operations' : 'Backend offline'}
          </span>

          <button
            type="button"
            className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
            onClick={onValidate}
            disabled={validating || !isOnline}
            title="Run O(N + S) consistency check"
          >
            <i className="bi bi-shield-check" />
            {validating ? 'Validating...' : 'Validate State'}
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
            style={{ borderColor: 'var(--border-subtle)', borderRadius: '10px' }}
            onClick={onRefresh}
          >
            <i className="bi bi-arrow-clockwise" />
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}

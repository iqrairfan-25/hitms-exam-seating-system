import React from 'react';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { key: 'sessions', label: 'Exam Sessions', icon: 'bi-calendar-event-fill' },
  { key: 'register', label: 'Register Student', icon: 'bi-person-plus-fill' },
  { key: 'lookup', label: 'Lookup & Cancel', icon: 'bi-search' },
  { key: 'seating-map', label: 'Live Seating Map', icon: 'bi-grid-1x2-fill' },
  { key: 'roster', label: 'Examination Roster', icon: 'bi-people-fill' }
];

export default function Sidebar({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  onOpenPortal,
  adminUser,
  onLogout
}) {
  const handleSelect = (key) => {
    onSelectPage(key);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop d-lg-none"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between mb-4 px-1">
          <div className="d-flex align-items-center gap-2">
            <div className="brand-icon-box" aria-hidden="true">
              <i className="bi bi-mortarboard-fill" />
            </div>
            <div>
              <div className="sidebar-brand-title lh-sm">HITMS</div>
              <div
                className="font-mono text-muted-slate text-uppercase"
                style={{ fontSize: '0.64rem', letterSpacing: '0.1em' }}
              >
                Exam Seating
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-light d-lg-none"
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div
          className="font-mono text-uppercase text-muted-slate px-2 mb-2"
          style={{ fontSize: '0.65rem', letterSpacing: '0.12em' }}
        >
          Workspace
        </div>

        <nav className="sidebar-nav d-flex flex-column gap-1 flex-grow-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`nav-link ${activePage === item.key ? 'active' : ''}`}
              onClick={() => handleSelect(item.key)}
            >
              <i className={`bi ${item.icon}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="d-flex flex-column gap-2 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {onOpenPortal && (
            <button
              type="button"
              className="btn btn-sm w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
              style={{
                background: 'rgba(229, 181, 82, 0.14)',
                color: '#f6d586',
                border: '1px solid rgba(229, 181, 82, 0.34)',
                borderRadius: 10
              }}
              onClick={() => {
                onCloseMobile();
                onOpenPortal();
              }}
            >
              <i className="bi bi-door-open-fill" />
              Replay Letter Portal
            </button>
          )}

          {adminUser && (
            <div
              className="d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="d-flex align-items-center gap-2 min-w-0">
                <i className="bi bi-shield-check text-warning" />
                <div className="min-w-0">
                  <div className="small fw-bold text-white text-truncate lh-sm">{adminUser.username}</div>
                  <div className="font-mono text-muted-slate" style={{ fontSize: '0.62rem' }}>
                    {adminUser.role || 'ADMIN'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm p-1 px-2"
                style={{
                  background: 'rgba(251, 113, 133, 0.14)',
                  color: '#fda4af',
                  border: '1px solid rgba(251, 113, 133, 0.3)',
                  borderRadius: 8
                }}
                onClick={() => {
                  onCloseMobile();
                  onLogout?.();
                }}
                title="Lock & Sign Out"
                aria-label="Lock and sign out"
              >
                <i className="bi bi-box-arrow-right" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
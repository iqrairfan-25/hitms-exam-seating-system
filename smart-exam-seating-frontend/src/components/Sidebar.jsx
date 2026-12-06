import React from 'react';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { key: 'register', label: 'Register Student', icon: 'bi-person-plus-fill' },
  { key: 'lookup', label: 'Lookup & Cancel', icon: 'bi-search' },
  { key: 'seating-map', label: 'Live Seating Map', icon: 'bi-grid-1x2-fill' },
  { key: 'roster', label: 'Examination Roster', icon: 'bi-people-fill' }
];

export default function Sidebar({
  activePage,
  onSelectPage,
  isOnline,
  mobileOpen,
  onCloseMobile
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
              <div className="fw-bold lh-sm text-white">HITMS</div>
              <div className="small text-muted-slate" style={{ fontSize: '0.75rem' }}>
                Examination Seating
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
          className="small text-uppercase fw-semibold text-muted-slate px-2 mb-2"
          style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}
        >
          Navigation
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

        <div
          className="p-3 rounded-3 mt-3"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <div className={`live-pill ${isOnline ? 'online' : 'offline'} w-100 justify-content-center`}>
            <span className="live-dot" />
            {isOnline ? 'System Connected' : 'Server Offline'}
          </div>
        </div>
      </aside>
    </>
  );
}
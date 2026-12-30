import React from 'react';
import OccupancyRing from './OccupancyRing';

export default function HeroOverview({ dashboard, hallCount, halls = [], onNavigate }) {
  const seats = halls.flatMap((hall) => hall.seats || []);
  const totalSeats = dashboard?.totalPhysicalSeats ?? seats.length;
  const totalAvailable =
    (dashboard?.availableOrdinarySeats ?? 0) + (dashboard?.availableAccessibleSeats ?? 0);
  const assigned = dashboard?.assignedStudents ?? 0;
  const active = dashboard?.activeStudents ?? 0;
  const waiting = dashboard?.waitingStudents ?? 0;
  const withdrawn = dashboard?.withdrawnStudents ?? 0;

  const fillPct = totalSeats ? Math.round(((totalSeats - totalAvailable) / totalSeats) * 100) : 0;
  const availPct = totalSeats ? Math.round((totalAvailable / totalSeats) * 100) : 0;
  const waitPct = active ? Math.round((waiting / active) * 100) : 0;
  const totalSeen = active + withdrawn || 1;
  const withdrawnPct = Math.round((withdrawn / totalSeen) * 100);

  const ordSeats = seats.filter((s) => !s.accessible);
  const accSeats = seats.filter((s) => s.accessible);

  const kpis = [
    {
      label: 'Active Students',
      value: active,
      sub: `${assigned} seated right now`,
      icon: 'bi-people-fill',
      accent: 'var(--emerald)',
      soft: 'var(--emerald-soft)',
      pct: totalSeats ? Math.min(100, Math.round((assigned / totalSeats) * 100)) : 0
    },
    {
      label: 'Seats Available',
      value: totalAvailable,
      sub: `${dashboard?.availableOrdinarySeats ?? 0} ord · ${dashboard?.availableAccessibleSeats ?? 0} acc`,
      icon: 'bi-grid-3x3-gap-fill',
      accent: 'var(--cobalt)',
      soft: 'var(--cobalt-soft)',
      pct: availPct
    },
    {
      label: 'Waiting List',
      value: waiting,
      sub: waiting > 0 ? 'Queued for next release' : 'No backlog',
      icon: 'bi-hourglass-split',
      accent: 'var(--amber)',
      soft: 'var(--amber-soft)',
      pct: waitPct
    },
    {
      label: 'Withdrawn',
      value: withdrawn,
      sub: 'Cancelled registrations',
      icon: 'bi-person-dash-fill',
      accent: 'var(--rose)',
      soft: 'var(--rose-soft)',
      pct: withdrawnPct
    }
  ];

  const actions = [
    {
      key: 'register',
      title: 'Register Student',
      desc: 'Add a student or import a CSV roster with automatic seat matching.',
      icon: 'bi-person-plus-fill',
      color: 'var(--emerald)',
      soft: 'var(--emerald-soft)',
      cta: 'Open Registration'
    },
    {
      key: 'lookup',
      title: 'Lookup & Cancel',
      desc: 'Inspect digital seat slips, waitlist rank, or process withdrawals.',
      icon: 'bi-search',
      color: 'var(--cobalt)',
      soft: 'var(--cobalt-soft)',
      cta: 'Find Student'
    },
    {
      key: 'seating-map',
      title: 'Live Seating Map',
      desc: 'Manage halls, desk layout, accessibility slots, and live occupancy.',
      icon: 'bi-grid-1x2-fill',
      color: 'var(--gold)',
      soft: 'var(--gold-soft)',
      cta: 'Inspect Halls'
    },
    {
      key: 'roster',
      title: 'Examination Roster',
      desc: 'Filter, sort by surname, print attendance sheets, or export CSV.',
      icon: 'bi-file-earmark-spreadsheet-fill',
      color: 'var(--sky)',
      soft: 'var(--sky-soft)',
      cta: 'Browse Roster'
    }
  ];

  return (
    <div>
      {/* Editorial Midnight Indigo Hero */}
      <section className="hero-banner mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <div className="hero-eyebrow mb-3">
              <i className="bi bi-compass-fill" />
              HITMS Control Console · Live Overview
            </div>
            <h1 className="hero-title mb-3">
              Every student. <em>Every seat.</em>
            </h1>
            <p className="mb-4" style={{ color: 'rgba(226, 232, 240, 0.86)', maxWidth: 560 }}>
              Coordinate examination halls, track live occupancy, issue digital seat slips, and
              manage sessions from one unified workspace.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-gold px-4 py-2" onClick={() => onNavigate('register')}>
                <i className="bi bi-person-plus-fill me-2" />
                Register Student
              </button>
              <button
                type="button"
                className="btn px-4 py-2 fw-semibold"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.22)',
                  borderRadius: 10
                }}
                onClick={() => onNavigate('seating-map')}
              >
                <i className="bi bi-grid-1x2-fill me-2" />
                Open Seating Map
              </button>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="d-flex flex-column gap-2 align-items-lg-end">
              <div className="hero-stat-pill">
                <i className="bi bi-building text-warning" />
                <span className="font-mono fw-bold">{hallCount}</span>
                <span>Examination Halls</span>
              </div>
              <div className="hero-stat-pill">
                <i className="bi bi-grid-3x3-gap" style={{ color: '#5eead4' }} />
                <span className="font-mono fw-bold">{totalSeats}</span>
                <span>Total Physical Seats</span>
              </div>
              <div className="hero-stat-pill">
                <i className="bi bi-pie-chart-fill" style={{ color: '#7dd3fc' }} />
                <span className="font-mono fw-bold">{fillPct}%</span>
                <span>Overall Hall Occupancy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Accented KPI Cards */}
      <div className="row g-3 mb-4">
        {kpis.map((k) => (
          <div className="col-6 col-xl-3" key={k.label}>
            <div className="kpi-card">
              <div className="kpi-accent-bar" style={{ background: k.accent }} />
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <div className="small fw-semibold text-muted-slate">{k.label}</div>
                  <div className="kpi-value mt-1" style={{ color: 'var(--text)' }}>
                    {k.value}
                  </div>
                </div>
                <div className="kpi-icon-tile" style={{ background: k.soft, color: k.accent }}>
                  <i className={`bi ${k.icon}`} />
                </div>
              </div>
              <div className="small text-muted-slate">{k.sub}</div>
              <div className="kpi-meter">
                <div
                  className="kpi-meter-fill"
                  style={{ width: `${Math.max(4, k.pct)}%`, background: k.accent }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Visual Analytics Row: Hall Occupancy Chart + Dual Rings */}
      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <div className="card panel-card h-100">
            <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="font-display fw-bold fs-5">
                <i className="bi bi-bar-chart-fill text-teal me-2" />
                Hall Occupancy Breakdown
              </div>
              <div className="d-flex align-items-center gap-3 small text-muted-slate">
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="legend-dot" style={{ background: 'var(--emerald)' }} /> Ordinary
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="legend-dot" style={{ background: 'var(--cobalt)' }} /> Accessible
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="legend-dot" style={{ background: 'var(--surface-3)', border: '1px solid var(--line-strong)' }} /> Open
                </span>
              </div>
            </div>
            <div className="card-body d-flex flex-column gap-2 justify-content-center">
              {halls.length === 0 ? (
                <div className="text-center py-4 text-muted-slate small">
                  No halls configured yet. Open Live Seating Map to add your first hall.
                </div>
              ) : (
                halls.map((hall) => {
                  const total = hall.seats.length || 1;
                  const ordUsed = hall.seats.filter((s) => !s.accessible && s.occupied).length;
                  const accUsed = hall.seats.filter((s) => s.accessible && s.occupied).length;
                  const used = ordUsed + accUsed;
                  const pct = Math.round((used / total) * 100);
                  return (
                    <div
                      key={hall.hallNumber}
                      className="hall-bar-row"
                      style={{ cursor: 'pointer' }}
                      onClick={() => onNavigate('seating-map')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && onNavigate('seating-map')}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold">
                          <i className="bi bi-building me-1 text-teal" />
                          Hall {hall.hallNumber}
                        </span>
                        <span className="font-mono small text-muted-slate">
                          <strong style={{ color: 'var(--text)' }}>{used}</strong> / {hall.seats.length} ({pct}%)
                        </span>
                      </div>
                      <div className="stacked-track">
                        <div
                          className="stacked-seg-ord"
                          style={{ width: `${(ordUsed / total) * 100}%` }}
                          title={`${ordUsed} ordinary occupied`}
                        />
                        <div
                          className="stacked-seg-acc"
                          style={{ width: `${(accUsed / total) * 100}%` }}
                          title={`${accUsed} accessible occupied`}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card panel-card h-100">
            <div className="card-header font-display fw-bold fs-5">
              <i className="bi bi-pie-chart-fill text-gold me-2" />
              Category Utilization
            </div>
            <div className="card-body d-flex flex-column justify-content-center gap-4">
              <OccupancyRing
                label="Ordinary Seats"
                used={ordSeats.filter((s) => s.occupied).length}
                total={ordSeats.length}
                color="var(--emerald)"
              />
              <OccupancyRing
                label="Accessible Seats"
                used={accSeats.filter((s) => s.occupied).length}
                total={accSeats.length}
                color="var(--cobalt)"
              />
              <div className="pt-2 border-top" style={{ borderColor: 'var(--line)' }}>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted-slate fw-semibold">Total Capacity Filled</span>
                  <span className="font-mono fw-bold">{fillPct}%</span>
                </div>
                <div className="kpi-meter mt-0" style={{ height: 8 }}>
                  <div
                    className="kpi-meter-fill"
                    style={{
                      width: `${fillPct}%`,
                      background: 'linear-gradient(90deg, var(--emerald), var(--gold))'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="row g-3">
        {actions.map((a) => (
          <div className="col-sm-6 col-xl-3" key={a.key}>
            <button type="button" className="action-card" onClick={() => onNavigate(a.key)}>
              <div>
                <div className="action-icon" style={{ background: a.soft, color: a.color }}>
                  <i className={`bi ${a.icon}`} />
                </div>
                <div className="action-title">{a.title}</div>
                <p className="small text-muted-slate mb-0">{a.desc}</p>
              </div>
              <div className="action-arrow" style={{ color: a.color }}>
                {a.cta} <i className="bi bi-arrow-right" />
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
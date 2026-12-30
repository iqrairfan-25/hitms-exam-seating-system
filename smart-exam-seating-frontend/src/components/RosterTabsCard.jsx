import React, { useState } from 'react';
import { groupLabel } from '../utils/groups';
import { downloadCsv, printAttendance } from '../utils/documents';

const TABS = [
  { key: 'registration', label: 'Registration Order', icon: 'bi-list-ol' },
  { key: 'sorted', label: 'Sorted by Surname', icon: 'bi-sort-alpha-down' },
  { key: 'waitOrdinary', label: 'Ordinary Waitlist', icon: 'bi-hourglass-split' },
  { key: 'waitAccessible', label: 'Accessible Waitlist', icon: 'bi-universal-access' }
];

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function RosterTabsCard({
  activeTab,
  onTabChange,
  students,
  halls = [],
  onRegister,
  groups = {},
  onCancelStudent,
  loading
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ status: '', hall: '', category: '', course: '', section: '' });
  const values = (key) =>
    [...new Set(Object.values(groups).map((g) => g[key]).filter(Boolean))].map((v) => [v, v]);
  const isWaitlist = activeTab.startsWith('wait');
  const term = query.trim().toLowerCase();

  const rows = (students || [])
    .map((student, i) => ({ ...student, position: i + 1 }))
    .filter((s) => s.name.toLowerCase().includes(term) || String(s.id).includes(term))
    .filter((s) => !filters.status || s.status === filters.status)
    .filter((s) => !filters.hall || String(s.hallNumber) === filters.hall)
    .filter((s) => !filters.category || String(s.needsAccessible) === filters.category)
    .filter((s) => !filters.course || groups[s.id]?.course === filters.course)
    .filter((s) => !filters.section || groups[s.id]?.section === filters.section);

  const assignedCount = rows.filter((r) => r.status === 'ASSIGNED').length;
  const waitingCount = rows.filter((r) => r.status === 'WAITING').length;
  const withdrawnCount = rows.filter((r) => r.status === 'WITHDRAWN').length;

  const select = (key, label, options) => (
    <select
      className="form-select form-select-sm w-auto"
      aria-label={label}
      value={filters[key]}
      onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
    >
      <option value="">{label}</option>
      {options.map(([value, text]) => (
        <option key={value} value={value}>{text}</option>
      ))}
    </select>
  );

  const exportRows = () =>
    downloadCsv('roster.csv', [
      ['id', 'name', 'needsAccessible', 'status', 'hall', 'seat', 'course', 'section'],
      ...rows.map((s) => [
        s.id, s.name, s.needsAccessible, s.status, s.hallNumber, s.seatNumber,
        groups[s.id]?.course, groups[s.id]?.section
      ])
    ]);

  return (
    <section className="card panel-card">
      <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="kpi-icon-tile"
            style={{ width: 38, height: 38, background: 'var(--sky-soft)', color: 'var(--sky)' }}
          >
            <i className="bi bi-people-fill" />
          </div>
          <div>
            <div className="font-display fw-bold fs-5 lh-sm">Examination Roster</div>
            <div className="small text-muted-slate">
              Showing <strong className="font-mono">{rows.length}</strong> record(s)
            </div>
          </div>
        </div>

        <ul className="nav nav-pills nav-pills-dark gap-1 flex-wrap">
          {TABS.map((tab) => (
            <li className="nav-item" key={tab.key}>
              <button
                type="button"
                className={`nav-link btn-sm d-inline-flex align-items-center gap-1 ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => onTabChange(tab.key)}
              >
                <i className={`bi ${tab.icon}`} />
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="card-body p-0">
        <div className="p-3 border-bottom" style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}>
          <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-2">
            <div className="input-group flex-grow-1" style={{ maxWidth: 380 }}>
              <span className="input-group-text" style={{ background: 'var(--surface)', borderColor: 'var(--line-strong)' }}>
                <i className="bi bi-search text-muted-slate" />
              </span>
              <input
                type="search"
                className="form-control"
                placeholder="Search by name or student ID"
                aria-label="Search roster"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="d-flex flex-wrap gap-2">
              <span className="status-badge status-ASSIGNED">{assignedCount} Seated</span>
              <span className="status-badge status-WAITING">{waitingCount} Waiting</span>
              <span className="status-badge status-WITHDRAWN">{withdrawnCount} Withdrawn</span>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            {select('status', 'All statuses', ['ASSIGNED', 'WAITING', 'WITHDRAWN'].map((v) => [v, v]))}
            {select('hall', 'All halls', halls.map((h) => [String(h.hallNumber), `Hall ${h.hallNumber}`]))}
            {select('category', 'All seat types', [['false', 'Ordinary'], ['true', 'Accessible']])}
            {select('course', 'All courses', values('course'))}
            {select('section', 'All sections', values('section'))}
            <div className="ms-auto d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-teal" onClick={exportRows} disabled={!rows.length}>
                <i className="bi bi-download me-1" /> Export CSV
              </button>
              <button type="button" className="btn btn-sm btn-teal" onClick={() => printAttendance(halls)}>
                <i className="bi bi-printer-fill me-1" /> Attendance Sheets
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5 text-muted-slate">Loading records...</div>
        ) : rows.length === 0 ? (
          <div className="text-center py-5 text-muted-slate small">
            <i className="bi bi-inbox fs-1 d-block mb-2 opacity-50" />
            {students?.length ? 'No students match your search or filters.' : 'No students in this view yet.'}
            {!students?.length && (
              <div>
                <button type="button" className="btn btn-teal btn-sm mt-3" onClick={onRegister}>
                  <i className="bi bi-person-plus-fill me-1" /> Register a Student
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark-custom table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th className="ps-3">Student ID</th>
                  <th>Student</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Hall / Seat</th>
                  <th className="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((student) => (
                  <tr key={student.id}>
                    <td className="ps-3 fw-semibold">#{student.id}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="avatar-mono">{initials(student.name)}</div>
                        <div>
                          <div className="fw-semibold">
                            {student.name}
                            {isWaitlist && (
                              <span className="status-badge status-WAITING ms-2">
                                #{student.position}{student.position === 1 ? ' next' : ''}
                              </span>
                            )}
                          </div>
                          {groupLabel(groups[student.id]) && (
                            <div className="small text-muted-slate">{groupLabel(groups[student.id])}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {student.needsAccessible ? (
                        <span className="badge badge-accessible">
                          <i className="bi bi-universal-access me-1" />
                          Accessible
                        </span>
                      ) : (
                        <span className="badge badge-ordinary">Ordinary</span>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${student.status}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="font-mono small fw-semibold">
                      {student.status === 'ASSIGNED'
                        ? `Hall ${student.hallNumber} · Seat ${student.seatNumber}`
                        : '—'}
                    </td>
                    <td className="text-end pe-3">
                      {student.status !== 'WITHDRAWN' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => onCancelStudent(student.id, student.name)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="small text-muted-slate">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
import React from 'react';

const TABS = [
  { key: 'registration', label: 'Registration Order' },
  { key: 'sorted', label: 'Sorted by Surname' },
  { key: 'waitOrdinary', label: 'Ordinary Waitlist' },
  { key: 'waitAccessible', label: 'Accessible Waitlist' }
];

export default function RosterTabsCard({
  activeTab,
  onTabChange,
  students,
  onCancelStudent,
  loading
}) {
  return (
    <section className="card panel-card">
      <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span className="fw-semibold text-white">
          <i className="bi bi-people-fill text-teal me-2" />
          Examination Roster &amp; Waiting Lists
        </span>

        <ul className="nav nav-pills nav-pills-dark gap-1">
          {TABS.map((tab) => (
            <li className="nav-item" key={tab.key}>
              <button
                type="button"
                className={`nav-link btn-sm ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => onTabChange(tab.key)}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="card-body p-0">
        {loading ? (
          <div className="text-center py-4 text-muted-slate">Loading records...</div>
        ) : !students || students.length === 0 ? (
          <div className="text-center py-4 text-muted-slate small">
            No student records in this view yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark-custom table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th className="ps-3">Student ID</th>
                  <th>Name</th>
                  <th>Seating Type</th>
                  <th>Status</th>
                  <th>Hall / Seat</th>
                  <th className="text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="ps-3 fw-semibold">#{student.id}</td>
                    <td>{student.name}</td>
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
                    <td className="small">
                      {student.status === 'ASSIGNED'
                        ? `Hall ${student.hallNumber}, Seat${student.seatNumber}`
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
import React from 'react';

export default function HeroOverview({ dashboard, hallCount, onNavigate }) {
  const totalAvailable =
    (dashboard?.availableOrdinarySeats ?? 0) + (dashboard?.availableAccessibleSeats ?? 0);

  return (
    <div>
      <section className="hero-card mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-5">
            <h1 className="hero-title mb-2">
              Every student. <span className="text-teal">Every seat.</span>
            </h1>
            <p className="text-muted-slate mb-3">
              Manage student registrations, examination hall seat allocations, waiting lists,
              and official examination rosters from one control console.
            </p>
            <div className="d-flex flex-wrap gap-3 small text-muted-slate">
              <span>
                <i className="bi bi-building me-1 text-teal" />
                {hallCount} Examination Halls
              </span>
              <span>
                <i className="bi bi-grid-3x3-gap me-1 text-teal" />
                {dashboard?.totalPhysicalSeats ?? 0} Total Seats
              </span>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <div className="kpi-card">
                  <div className="small text-muted-slate mb-1">Active Students</div>
                  <div className="kpi-value">{dashboard?.activeStudents ?? 0}</div>
                  <div className="small text-muted-slate mt-1">
                    {dashboard?.assignedStudents ?? 0} seated
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="kpi-card">
                  <div className="small text-muted-slate mb-1">Seats Available</div>
                  <div className="kpi-value text-teal">{totalAvailable}</div>
                  <div className="small text-muted-slate mt-1">
                    {dashboard?.availableOrdinarySeats ?? 0} ord · {dashboard?.availableAccessibleSeats ?? 0} acc
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="kpi-card">
                  <div className="small text-muted-slate mb-1">Waiting List</div>
                  <div className="kpi-value text-warning">{dashboard?.waitingStudents ?? 0}</div>
                  <div className="small text-muted-slate mt-1">Pending seat</div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="kpi-card">
                  <div className="small text-muted-slate mb-1">Withdrawn</div>
                  <div className="kpi-value text-light">{dashboard?.withdrawnStudents ?? 0}</div>
                  <div className="small text-muted-slate mt-1">Cancelled</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="card panel-card h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <h6 className="fw-bold text-white mb-2">
                  <i className="bi bi-person-plus-fill text-teal me-2" />
                  Register Student
                </h6>
                <p className="small text-muted-slate mb-3">
                  Add a new student and automatically assign a compatible hall seat.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-teal"
                onClick={() => onNavigate('register')}
              >
                Open Registration
              </button>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card panel-card h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <h6 className="fw-bold text-white mb-2">
                  <i className="bi bi-search text-teal me-2" />
                  Lookup &amp; Cancel
                </h6>
                <p className="small text-muted-slate mb-3">
                  Find a student by ID to check seat details or process a withdrawal.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-teal"
                onClick={() => onNavigate('lookup')}
              >
                Open Lookup
              </button>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card panel-card h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <h6 className="fw-bold text-white mb-2">
                  <i className="bi bi-grid-1x2-fill text-teal me-2" />
                  Live Seating Map
                </h6>
                <p className="small text-muted-slate mb-3">
                  Inspect hall-by-hall occupancy and accessible seat availability.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-teal"
                onClick={() => onNavigate('seating-map')}
              >
                View Seating Map
              </button>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="card panel-card h-100">
            <div className="card-body d-flex flex-column justify-content-between">
              <div>
                <h6 className="fw-bold text-white mb-2">
                  <i className="bi bi-people-fill text-teal me-2" />
                  Examination Roster
                </h6>
                <p className="small text-muted-slate mb-3">
                  View registration lists, surname-sorted rosters, and waiting lists.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-teal"
                onClick={() => onNavigate('roster')}
              >
                View Roster
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
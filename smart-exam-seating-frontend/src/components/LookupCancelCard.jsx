import React, { useState } from 'react';

export default function LookupCancelCard({ onSearch, onCancel, disabled }) {
  const [queryId, setQueryId] = useState('');
  const [foundStudent, setFoundStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setFoundStudent(null);

    const parsedId = Number.parseInt(queryId, 10);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setFeedback({ type: 'danger', text: 'Enter a valid positive Student ID.' });
      return;
    }

    setLoading(true);
    try {
      const student = await onSearch(parsedId);
      setFoundStudent(student);
    } catch (err) {
      setFeedback({ type: 'warning', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!foundStudent) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await onCancel(foundStudent.id);
      setFoundStudent(res.withdrawnStudent);
      const extra = res.reassignedStudent
        ? ` Seat reassigned to ${res.reassignedStudent.name} (ID ${res.reassignedStudent.id}).`
        : '';
      setFeedback({ type: 'success', text: `${res.message}${extra}` });
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card panel-card">
      <div className="card-header d-flex align-items-center justify-content-between">
        <span className="fw-semibold text-white">
          <i className="bi bi-search text-teal me-2" />
          Student Lookup &amp; Cancellation
        </span>
      </div>
      <div className="card-body">
        <form onSubmit={handleSearch} className="input-group mb-3">
          <input
            type="number"
            min="1"
            className="form-control form-control-dark"
            placeholder="Search by Student ID (e.g. 1001)"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            required
          />
          <button className="btn btn-teal px-4" type="submit" disabled={loading || disabled}>
            {loading ? 'Searching...' : 'Lookup'}
          </button>
        </form>

        {foundStudent ? (
          <div
            className="p-3 rounded-3"
            style={{
              backgroundColor: 'rgba(11, 25, 44, 0.65)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
              <div>
                <div className="fw-bold text-white">
                  {foundStudent.name}{' '}
                  <span className="text-muted-slate fw-normal">#{foundStudent.id}</span>
                </div>
                <div className="small text-muted-slate">
                  {foundStudent.needsAccessible ? 'Accessible Seating Required' : 'Ordinary Seating'}
                </div>
              </div>
              <span className={`status-badge status-${foundStudent.status}`}>
                {foundStudent.status}
              </span>
            </div>

            <div className="small mb-3">
              {foundStudent.status === 'ASSIGNED' ? (
                <span className="text-teal fw-semibold">
                  <i className="bi bi-geo-alt-fill me-1" />
                  Hall {foundStudent.hallNumber} · Seat {foundStudent.seatNumber}
                </span>
              ) : foundStudent.status === 'WAITING' ? (
                <span className="text-warning">
                  <i className="bi bi-hourglass-split me-1" />
                  On {foundStudent.needsAccessible ? 'Accessible' : 'Ordinary'} Waiting List
                </span>
              ) : (
                <span className="text-muted-slate">
                  <i className="bi bi-x-circle me-1" />
                  Registration withdrawn
                </span>
              )}
            </div>

            {foundStudent.status !== 'WITHDRAWN' && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={handleCancel}
                disabled={loading}
              >
                <i className="bi bi-person-dash me-1" />
                Cancel Registration &amp; Release Seat
              </button>
            )}
          </div>
        ) : (
          <div className="text-muted-slate small py-3 text-center">
            Enter a Student ID to view seating details or cancel a registration.
          </div>
        )}

        {feedback && (
          <div className={`alert alert-${feedback.type} mt-3 mb-0 py-2 small`} role="alert">
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
}
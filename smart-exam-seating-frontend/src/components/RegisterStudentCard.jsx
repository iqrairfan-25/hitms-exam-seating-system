import React, { useState } from 'react';

export default function RegisterStudentCard({ onRegister, disabled }) {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [needsAccessible, setNeedsAccessible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const parsedId = Number.parseInt(studentId, 10);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      setFeedback({ type: 'danger', text: 'Student ID must be a positive number.' });
      return;
    }
    if (!name.trim()) {
      setFeedback({ type: 'danger', text: 'Student full name is required.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await onRegister({
        id: parsedId,
        name: name.trim(),
        needsAccessible
      });
      const s = res.student;
      const seatInfo =
        s.status === 'ASSIGNED'
          ? `Assigned Hall ${s.hallNumber}, Seat ${s.seatNumber}.`
          : 'Added to the waiting list.';
      setFeedback({ type: 'success', text: `${res.message} (${s.name} — ${seatInfo})` });
      setStudentId('');
      setName('');
      setNeedsAccessible(false);
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card panel-card">
      <div className="card-header d-flex align-items-center justify-content-between">
        <span className="fw-semibold text-white">
          <i className="bi bi-person-plus-fill text-teal me-2" />
          Register Student &amp; Allocate Seat
        </span>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-4">
            <label htmlFor="studentIdInput" className="form-label small fw-medium">
              Student ID
            </label>
            <input
              id="studentIdInput"
              type="number"
              min="1"
              className="form-control form-control-dark"
              placeholder="e.g. 1001"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
          </div>

          <div className="col-md-8">
            <label htmlFor="studentNameInput" className="form-label small fw-medium">
              Full Name
            </label>
            <input
              id="studentNameInput"
              type="text"
              className="form-control form-control-dark"
              placeholder="e.g. Ali Ahmed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-medium d-block">
              Seat Category (Select one)
            </label>
            <div className="row g-2">
              <div className="col-sm-6 d-grid">
                <button
                  type="button"
                  className={`btn ${!needsAccessible ? 'btn-teal' : 'btn-outline-teal'}`}
                  onClick={() => setNeedsAccessible(false)}
                >
                  <i className="bi bi-person-workspace me-2" />
                  Ordinary Seat
                </button>
              </div>
              <div className="col-sm-6 d-grid">
                <button
                  type="button"
                  className={`btn ${needsAccessible ? 'btn-teal' : 'btn-outline-teal'}`}
                  onClick={() => setNeedsAccessible(true)}
                >
                  <i className="bi bi-universal-access me-2" />
                  Accessible Seat
                </button>
              </div>
            </div>
            <div className="form-text text-muted-slate mt-1">
              The next available seat in the selected category will be assigned automatically.
            </div>
          </div>

          <div className="col-12">
            <button
              type="submit"
              className="btn btn-teal px-4"
              disabled={submitting || disabled}
            >
              {submitting ? 'Registering...' : 'Register & Allocate Seat'}
            </button>
          </div>
        </form>

        {feedback && (
          <div className={`alert alert-${feedback.type} mt-3 mb-0 py-2 small`} role="alert">
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
}
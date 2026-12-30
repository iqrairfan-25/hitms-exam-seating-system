import React, { useState } from 'react';

export default function RegisterStudentCard({ onRegister, disabled }) {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [needsAccessible, setNeedsAccessible] = useState(false);
  const [course, setCourse] = useState('');
  const [section, setSection] = useState('');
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
        needsAccessible,
        course: course.trim(),
        section: section.trim()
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
      setCourse('');
      setSection('');
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card panel-card">
      <div className="card-header d-flex align-items-center gap-2">
        <div
          className="kpi-icon-tile"
          style={{ width: 38, height: 38, background: 'var(--emerald-soft)', color: 'var(--emerald)' }}
        >
          <i className="bi bi-person-plus-fill" />
        </div>
        <div>
          <div className="font-display fw-bold fs-5 lh-sm">Register Student &amp; Allocate Seat</div>
          <div className="small text-muted-slate">
            Automatically matches the next open seat in the selected category
          </div>
        </div>
      </div>

      <div className="card-body p-3 p-lg-4">
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-4">
            <label htmlFor="studentIdInput" className="form-label small fw-semibold">
              Student ID
            </label>
            <input
              id="studentIdInput"
              type="number"
              min="1"
              className="form-control font-mono"
              placeholder="e.g. 1001"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
          </div>

          <div className="col-md-8">
            <label htmlFor="studentNameInput" className="form-label small fw-semibold">
              Full Name
            </label>
            <input
              id="studentNameInput"
              type="text"
              className="form-control"
              placeholder="e.g. Ali Ahmed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="course" className="form-label small fw-semibold">
              Course <span className="text-muted-slate fw-normal">(optional)</span>
            </label>
            <input
              id="course"
              className="form-control"
              placeholder="e.g. CS, SE, IT"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label htmlFor="section" className="form-label small fw-semibold">
              Section <span className="text-muted-slate fw-normal">(optional)</span>
            </label>
            <input
              id="section"
              className="form-control"
              placeholder="e.g. A, B"
              value={section}
              onChange={(e) => setSection(e.target.value)}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold d-block mb-2">
              Seat Category
            </label>
            <div className="row g-3">
              <div className="col-sm-6">
                <button
                  type="button"
                  className={`cat-card ${!needsAccessible ? 'selected' : ''}`}
                  onClick={() => setNeedsAccessible(false)}
                >
                  <div
                    className="kpi-icon-tile"
                    style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}
                  >
                    <i className="bi bi-person-workspace" />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-bold">Ordinary Seat</div>
                    <div className="small text-muted-slate">Standard examination desk</div>
                  </div>
                  {!needsAccessible && (
                    <i className="bi bi-check-circle-fill fs-5 text-teal" />
                  )}
                </button>
              </div>
              <div className="col-sm-6">
                <button
                  type="button"
                  className={`cat-card ${needsAccessible ? 'selected' : ''}`}
                  onClick={() => setNeedsAccessible(true)}
                >
                  <div
                    className="kpi-icon-tile"
                    style={{ background: 'var(--sky-soft)', color: 'var(--sky)' }}
                  >
                    <i className="bi bi-universal-access" />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-bold">Accessible Seat</div>
                    <div className="small text-muted-slate">Priority accessible desk</div>
                  </div>
                  {needsAccessible && (
                    <i className="bi bi-check-circle-fill fs-5 text-teal" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="col-12 pt-1">
            <button
              type="submit"
              className="btn btn-teal px-4 py-2"
              disabled={submitting || disabled}
            >
              <i className="bi bi-check2-circle me-2" />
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
import React, { useEffect, useState } from 'react';
import { seatingApi } from '../api/seatingApi';
import { confirmAction } from './ConfirmModal';
import { printSeatSlip } from '../utils/documents';

export default function LookupCancelCard({ onSearch, onCancel, disabled }) {
  const [queryId, setQueryId] = useState('');
  const [foundStudent, setFoundStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    setPosition(0);
    if (foundStudent?.status !== 'WAITING') return;
    seatingApi
      .getWaitingList(foundStudent.needsAccessible)
      .then((list) => setPosition(list.findIndex((s) => s.id === foundStudent.id) + 1))
      .catch(() => {});
  }, [foundStudent]);

  const showSlip = async () => {
    const s = foundStudent;
    const print = await confirmAction({
      title: 'Official Seat Slip',
      action: 'Print Slip',
      cancel: 'Close',
      tone: 'btn-teal',
      message: (
        <>
          <strong>{s.name}</strong>
          <br />
          Student ID: {s.id}
          <br />
          Hall {s.hallNumber}, Seat {s.seatNumber}
        </>
      )
    });
    if (print) printSeatSlip(s);
  };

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
      const res = await onCancel(foundStudent.id, foundStudent.name);
      if (!res) return;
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
      <div className="card-header d-flex align-items-center gap-2">
        <div
          className="kpi-icon-tile"
          style={{ width: 38, height: 38, background: 'var(--cobalt-soft)', color: 'var(--cobalt)' }}
        >
          <i className="bi bi-search" />
        </div>
        <div>
          <div className="font-display fw-bold fs-5 lh-sm">Student Lookup &amp; Seat Slip</div>
          <div className="small text-muted-slate">
            Search by ID to inspect assignments, print admission slips, or release seats
          </div>
        </div>
      </div>

      <div className="card-body p-3 p-lg-4">
        <form onSubmit={handleSearch} className="input-group input-group-lg mb-4">
          <span className="input-group-text" style={{ background: 'var(--surface-2)', borderColor: 'var(--line-strong)' }}>
            <i className="bi bi-hash text-teal" />
          </span>
          <input
            type="number"
            min="1"
            className="form-control font-mono"
            placeholder="Enter Student ID (e.g. 1001 or 9001)"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            required
          />
          <button className="btn btn-teal px-4" type="submit" disabled={loading || disabled}>
            <i className="bi bi-search me-2" />
            {loading ? 'Searching...' : 'Lookup'}
          </button>
        </form>

        {foundStudent ? (
          <div className="seat-slip mx-auto" style={{ maxWidth: 640 }}>
            <div className="seat-slip-header">
              <div>
                <div
                  className="font-mono text-uppercase"
                  style={{ fontSize: '0.68rem', letterSpacing: '0.14em', color: '#f6d586' }}
                >
                  HITMS Examination Pass
                </div>
                <div className="font-display fw-bold fs-4 lh-sm mt-1">{foundStudent.name}</div>
              </div>
              <span className={`status-badge status-${foundStudent.status}`}>
                {foundStudent.status}
              </span>
            </div>

            <div className="p-4">
              <div className="row g-3">
                <div className="col-6 col-sm-4">
                  <div className="small text-muted-slate">Student ID</div>
                  <div className="font-mono fw-bold fs-5">#{foundStudent.id}</div>
                </div>
                <div className="col-6 col-sm-4">
                  <div className="small text-muted-slate">Category</div>
                  <div className="mt-1">
                    <span className={`badge ${foundStudent.needsAccessible ? 'badge-accessible' : 'badge-ordinary'}`}>
                      {foundStudent.needsAccessible ? 'Accessible' : 'Ordinary'}
                    </span>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div className="small text-muted-slate">Assignment</div>
                  {foundStudent.status === 'ASSIGNED' ? (
                    <div className="font-mono fw-bold fs-5 text-teal">
                      H{foundStudent.hallNumber} · S{foundStudent.seatNumber}
                    </div>
                  ) : foundStudent.status === 'WAITING' ? (
                    <div className="fw-bold text-warning">
                      Waitlist {position > 0 ? `#${position}` : ''}
                    </div>
                  ) : (
                    <div className="fw-semibold text-muted-slate">Withdrawn</div>
                  )}
                </div>
              </div>

              {foundStudent.status === 'WAITING' && position > 0 && (
                <div
                  className="mt-3 p-3 rounded-3 small d-flex align-items-center gap-2"
                  style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}
                >
                  <i className="bi bi-hourglass-split fs-5" />
                  <span>
                    Currently <strong>#{position}</strong> in the{' '}
                    {foundStudent.needsAccessible ? 'Accessible' : 'Ordinary'} queue
                    {position === 1 ? ' — next in line when a seat opens.' : '.'}
                  </span>
                </div>
              )}

              <div className="seat-slip-divider" />

              <div className="d-flex flex-wrap gap-2">
                {foundStudent.status === 'ASSIGNED' && (
                  <button type="button" className="btn btn-teal" onClick={showSlip}>
                    <i className="bi bi-printer-fill me-2" />
                    View &amp; Print Seat Slip
                  </button>
                )}
                {foundStudent.status !== 'WITHDRAWN' && (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    <i className="bi bi-person-dash me-2" />
                    Cancel Registration &amp; Release Seat
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="text-center py-5 rounded-4"
            style={{ background: 'var(--surface-2)', border: '1px dashed var(--line-strong)' }}
          >
            <i className="bi bi-ticket-perforated fs-1 text-muted-slate opacity-50 d-block mb-2" />
            <div className="fw-semibold mb-1">No student selected</div>
            <div className="small text-muted-slate">
              Enter a Student ID above to generate their digital seat slip or manage cancellation.
            </div>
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
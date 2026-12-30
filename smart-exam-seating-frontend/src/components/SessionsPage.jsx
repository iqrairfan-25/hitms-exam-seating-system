import React, { useState } from 'react';
import { activeSession, seatingApi, switchSession } from '../api/seatingApi';
import { confirmAction } from './ConfirmModal';

const BLANK = { id: null, course: '', date: '', timeSlot: 'Morning' };

export const sessionName = (s) => [s.course, s.date, s.timeSlot].filter(Boolean).join(', ');

function formatDateChip(dateStr) {
  if (!dateStr) return { day: '—', month: 'ALL' };
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { day: '—', month: 'DATE' };
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase()
  };
}

function slotIcon(slot = '') {
  const s = slot.toLowerCase();
  if (s.includes('morning')) return 'bi-sunrise-fill';
  if (s.includes('afternoon')) return 'bi-sun-fill';
  if (s.includes('evening') || s.includes('night')) return 'bi-moon-stars-fill';
  return 'bi-clock-fill';
}

export default function SessionsPage({ sessions, onChanged }) {
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');

  if (!sessions) {
    return (
      <div className="alert alert-warning d-flex align-items-center gap-2">
        <i className="bi bi-exclamation-triangle-fill" />
        Sessions need the updated backend. The other pages still work.
      </div>
    );
  }

  const attempt = async (action) => {
    setError('');
    try {
      await action();
      await onChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  const save = (e) => {
    e.preventDefault();
    attempt(async () => {
      await seatingApi.saveSession(form.id, form);
      setForm(BLANK);
    });
  };

  const remove = async (s) => {
    const ok = await confirmAction({
      title: `Delete ${s.course}?`,
      message: 'It will be removed from the session list, along with access to its registrations.',
      action: 'Delete session'
    });
    if (!ok) return;
    await attempt(async () => {
      await seatingApi.deleteSession(s.id);
      if (s.id === activeSession.id) switchSession('default');
    });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="card panel-card">
        <div className="card-header d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <div
              className="kpi-icon-tile"
              style={{ width: 38, height: 38, background: 'var(--emerald-soft)', color: 'var(--emerald)' }}
            >
              <i className={`bi ${form.id ? 'bi-pencil-square' : 'bi-calendar-plus-fill'}`} />
            </div>
            <div>
              <div className="font-display fw-bold fs-5 lh-sm">
                {form.id ? 'Edit Exam Session' : 'Create Exam Session'}
              </div>
              <div className="small text-muted-slate">
                Each session keeps its own isolated halls, roster, and activity log
              </div>
            </div>
          </div>
          {form.id && (
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setForm(BLANK)}>
              Cancel edit
            </button>
          )}
        </div>

        <div className="card-body">
          <form onSubmit={save} className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-semibold" htmlFor="course">Course / Paper Title</label>
              <input
                id="course"
                type="text"
                className="form-control"
                placeholder="e.g. Data Structures Final"
                required
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold" htmlFor="date">Exam Date</label>
              <input
                id="date"
                type="date"
                className="form-control"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold" htmlFor="timeSlot">Time Slot</label>
              <input
                id="timeSlot"
                type="text"
                className="form-control"
                list="slotPresets"
                required
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              />
              <datalist id="slotPresets">
                <option value="Morning" />
                <option value="Afternoon" />
                <option value="Evening" />
              </datalist>
            </div>
            <div className="col-md-2">
              <button className="btn btn-teal w-100 py-2">
                <i className={`bi ${form.id ? 'bi-check2-circle' : 'bi-plus-lg'} me-1`} />
                {form.id ? 'Save' : 'Add'}
              </button>
            </div>
          </form>
          {error && <div className="alert alert-danger mt-3 mb-0 py-2 small">{error}</div>}
        </div>
      </div>

      {/* Visual Session Cards Grid */}
      <div className="row g-3">
        {sessions.map((s) => {
          const isActive = s.id === activeSession.id;
          const chip = formatDateChip(s.date);
          return (
            <div key={s.id} className="col-md-6 col-xl-4">
              <div className={`session-card ${isActive ? 'active-session' : ''}`}>
                <div className="d-flex align-items-start gap-3 mb-3">
                  <div className="date-chip font-mono">
                    <div style={{ fontSize: '0.62rem', opacity: 0.78, letterSpacing: '0.08em' }}>
                      {chip.month}
                    </div>
                    <div className="fw-bold fs-4">{chip.day}</div>
                  </div>
                  <div className="min-w-0 flex-grow-1">
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                      <span className="font-display fw-bold fs-5 text-truncate">
                        {s.course || 'Default Session'}
                      </span>
                      {isActive && (
                        <span className="status-badge status-ASSIGNED flex-shrink-0">
                          <span className="live-dot" style={{ width: 6, height: 6 }} />
                          Active
                        </span>
                      )}
                    </div>
                    <div className="d-flex flex-wrap gap-2 small text-muted-slate">
                      <span>
                        <i className={`bi ${slotIcon(s.timeSlot)} me-1 text-gold`} />
                        {s.timeSlot || 'Flexible'}
                      </span>
                      {s.date && (
                        <span className="font-mono">
                          <i className="bi bi-calendar3 me-1" />
                          {s.date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2 pt-2 border-top" style={{ borderColor: 'var(--line)' }}>
                  {!isActive ? (
                    <button
                      type="button"
                      className="btn btn-sm btn-teal flex-grow-1"
                      onClick={() => switchSession(s.id)}
                    >
                      <i className="bi bi-box-arrow-in-right me-1" />
                      Switch to Session
                    </button>
                  ) : (
                    <span className="small fw-semibold text-teal me-auto align-self-center">
                      <i className="bi bi-check-circle-fill me-1" />
                      Currently open
                    </span>
                  )}

                  {s.id !== 'default' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setForm(s)}
                        aria-label={`Edit ${s.course}`}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => remove(s)}
                        aria-label={`Delete ${s.course}`}
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

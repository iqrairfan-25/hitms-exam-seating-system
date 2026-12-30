import React, { useState } from 'react';
import { groupLabel, hasConflict } from '../utils/groups';
import OccupancyRing from './OccupancyRing';
import { confirmAction } from './ConfirmModal';

export default function HallSeatingMap({
  halls,
  groups = {},
  onCancelSeat,
  onAddHall,
  onUpdateHall,
  onDeleteHall,
  onUpdateSeat,
  onDeleteSeat,
  disabled
}) {
  const [newHallNumber, setNewHallNumber] = useState('');
  const [ordinarySeats, setOrdinarySeats] = useState(4);
  const [accessibleSeats, setAccessibleSeats] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [editingHall, setEditingHall] = useState(null);
  const [editingSeat, setEditingSeat] = useState(null);

  const handleAddHall = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const ord = Number.parseInt(ordinarySeats, 10) || 0;
    const acc = Number.parseInt(accessibleSeats, 10) || 0;
    const hallNum = newHallNumber.trim() ? Number.parseInt(newHallNumber, 10) : null;

    if (hallNum !== null && (!Number.isInteger(hallNum) || hallNum <= 0)) {
      setFeedback({ type: 'danger', text: 'Hall number must be positive.' });
      return;
    }
    if (ord < 0 || acc < 0 || ord + acc <= 0) {
      setFeedback({ type: 'danger', text: 'Enter at least 1 seat (non-negative counts).' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await onAddHall({
        hallNumber: hallNum,
        ordinarySeats: ord,
        accessibleSeats: acc
      });
      setFeedback({
        type: 'success',
        text: `Hall ${created.hallNumber} added with ${ord} ordinary and ${acc} accessible seat(s).`
      });
      setNewHallNumber('');
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const startEditHall = (hall) => {
    const ordCount = hall.seats.filter((s) => !s.accessible).length;
    const accCount = hall.seats.filter((s) => s.accessible).length;
    setEditingHall({
      originalHallNumber: hall.hallNumber,
      newHallNumber: hall.hallNumber,
      ordinarySeats: ordCount,
      accessibleSeats: accCount
    });
  };

  const saveEditHall = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const updated = await onUpdateHall(editingHall.originalHallNumber, {
        newHallNumber: Number.parseInt(editingHall.newHallNumber, 10),
        ordinarySeats: Number.parseInt(editingHall.ordinarySeats, 10) || 0,
        accessibleSeats: Number.parseInt(editingHall.accessibleSeats, 10) || 0
      });
      setFeedback({ type: 'success', text: `Hall ${updated.hallNumber} updated.` });
      setEditingHall(null);
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    }
  };

  const handleDeleteHallClick = async (hallNumber) => {
    if (!(await confirmAction({ title: `Delete Hall ${hallNumber}?`, message: 'The hall and its empty seats will be removed.', action: 'Delete hall' }))) return;
    setFeedback(null);
    try {
      await onDeleteHall(hallNumber);
      setFeedback({ type: 'info', text: `Hall ${hallNumber} deleted.` });
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    }
  };

  const startEditSeat = (seat) => {
    setEditingSeat({
      hallNumber: seat.hallNumber,
      originalSeatNumber: seat.seatNumber,
      newSeatNumber: seat.seatNumber,
      accessible: seat.accessible
    });
  };

  const saveEditSeat = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const updated = await onUpdateSeat(
        editingSeat.hallNumber,
        editingSeat.originalSeatNumber,
        {
          newSeatNumber: Number.parseInt(editingSeat.newSeatNumber, 10),
          accessible: editingSeat.accessible
        }
      );
      setFeedback({
        type: 'success',
        text: `Hall ${updated.hallNumber}, Seat ${updated.seatNumber} updated.`
      });
      setEditingSeat(null);
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    }
  };

  const handleDeleteSeatClick = async (hallNumber, seatNumber) => {
    if (!(await confirmAction({ title: `Delete seat ${seatNumber}?`, message: `It will be removed from Hall ${hallNumber}.`, action: 'Delete seat' }))) return;
    setFeedback(null);
    try {
      await onDeleteSeat(hallNumber, seatNumber);
      setFeedback({ type: 'info', text: `Seat ${seatNumber} in Hall ${hallNumber} deleted.` });
    } catch (err) {
      setFeedback({ type: 'danger', text: err.message });
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <section className="card panel-card">
        <div className="card-header">
          <span className="fw-semibold text-white">
            <i className="bi bi-building-add text-teal me-2" />
            Add Examination Hall
          </span>
        </div>
        <div className="card-body">
          <form onSubmit={handleAddHall} className="row g-3 align-items-end">
            <div className="col-sm-3">
              <label htmlFor="hallNumInput" className="form-label small fw-medium">
                Hall Number (Optional)
              </label>
              <input
                id="hallNumInput"
                type="number"
                min="1"
                className="form-control form-control-dark"
                placeholder="Auto"
                value={newHallNumber}
                onChange={(e) => setNewHallNumber(e.target.value)}
              />
            </div>

            <div className="col-sm-3">
              <label htmlFor="ordSeatsInput" className="form-label small fw-medium">
                Ordinary Seats
              </label>
              <input
                id="ordSeatsInput"
                type="number"
                min="0"
                className="form-control form-control-dark"
                value={ordinarySeats}
                onChange={(e) => setOrdinarySeats(e.target.value)}
                required
              />
            </div>

            <div className="col-sm-3">
              <label htmlFor="accSeatsInput" className="form-label small fw-medium">
                Accessible Seats
              </label>
              <input
                id="accSeatsInput"
                type="number"
                min="0"
                className="form-control form-control-dark"
                value={accessibleSeats}
                onChange={(e) => setAccessibleSeats(e.target.value)}
                required
              />
            </div>

            <div className="col-sm-3 d-grid">
              <button
                type="submit"
                className="btn btn-teal"
                disabled={submitting || disabled}
              >
                {submitting ? 'Adding...' : 'Add Hall'}
              </button>
            </div>
          </form>

          {feedback && (
            <div className={`alert alert-${feedback.type} mt-3 mb-0 py-2 small`} role="alert">
              {feedback.text}
            </div>
          )}
        </div>
      </section>

      <section className="card panel-card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span className="fw-semibold text-white">
            <i className="bi bi-grid-1x2-fill text-teal me-2" />
            Live Examination Hall Seating Map
          </span>
          <div className="d-flex flex-wrap gap-3 small text-muted-slate">
            <span>
              <span className="badge badge-ordinary me-1">Free</span> Available
            </span>
            <span>
              <span className="badge badge-accessible me-1">Occupied</span> Assigned
            </span>
            <span>
              <i className="bi bi-universal-access text-info me-1" /> Accessible Seat
            </span>
          </div>
        </div>

        <div className="card-body">
          {!halls || halls.length === 0 ? (
            <div className="text-muted-slate text-center py-4">No hall data loaded.</div>
          ) : (
            <div className="row g-3">
              {halls.map((hall) => {
                const occupiedCount = hall.seats.filter((s) => s.occupied).length;
                const isEditingThisHall =
                  editingHall && editingHall.originalHallNumber === hall.hallNumber;

                return (
                  <div key={hall.hallNumber} className="col-12 col-xxl-6">
                    <div className="hall-card">
                      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
                        <div>
                          <h6 className="mb-0 fw-bold text-white">Hall {hall.hallNumber}</h6>
                          <span className="small text-muted-slate">
                            {occupiedCount} / {hall.seats.length} occupied
                          </span>
                        </div>
                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-teal"
                            onClick={() => startEditHall(hall)}
                            title="Edit hall"
                            disabled={disabled}
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteHallClick(hall.hallNumber)}
                            title="Delete hall"
                            disabled={disabled}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>

                      {isEditingThisHall && (
                        <form
                          onSubmit={saveEditHall}
                          className="p-2 mb-3 rounded-3"
                          style={{
                            backgroundColor: 'var(--surface-2)',
                            border: '1px solid var(--border-subtle)'
                          }}
                        >
                          <div className="row g-2 mb-2">
                            <div className="col-4">
                              <label className="form-label small mb-1">Hall #</label>
                              <input
                                type="number"
                                min="1"
                                className="form-control form-control-sm form-control-dark"
                                value={editingHall.newHallNumber}
                                onChange={(e) =>
                                  setEditingHall({ ...editingHall, newHallNumber: e.target.value })
                                }
                                required
                              />
                            </div>
                            <div className="col-4">
                              <label className="form-label small mb-1">Ordinary</label>
                              <input
                                type="number"
                                min="0"
                                className="form-control form-control-sm form-control-dark"
                                value={editingHall.ordinarySeats}
                                onChange={(e) =>
                                  setEditingHall({ ...editingHall, ordinarySeats: e.target.value })
                                }
                                required
                              />
                            </div>
                            <div className="col-4">
                              <label className="form-label small mb-1">Accessible</label>
                              <input
                                type="number"
                                min="0"
                                className="form-control form-control-sm form-control-dark"
                                value={editingHall.accessibleSeats}
                                onChange={(e) =>
                                  setEditingHall({ ...editingHall, accessibleSeats: e.target.value })
                                }
                                required
                              />
                            </div>
                          </div>
                          <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-sm btn-teal flex-grow-1">
                              Save Hall
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-light"
                              onClick={() => setEditingHall(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="mb-3">
                        <OccupancyRing label="Occupied" used={occupiedCount} total={hall.seats.length} />
                      </div>
                      <div className="podium">Front / Podium</div>
                      <div className="desk-grid">
                        {hall.seats.map((seat, index) => {
                          const isEditingThisSeat =
                            editingSeat &&
                            editingSeat.hallNumber === seat.hallNumber &&
                            editingSeat.originalSeatNumber === seat.seatNumber;

                          return (
                            <div
                              key={`${seat.hallNumber}-${seat.seatNumber}`}
                              className={`seat-tile ${seat.occupied ? 'seat-occupied' : 'seat-free'}`}
                              data-conflict={hasConflict(hall.seats, index, groups) || undefined}
                              style={{ animationDelay: `${Math.min(index, 30) * 25}ms` }}
                              title={seat.occupied ? [seat.studentName, `ID ${seat.studentId}`, groupLabel(groups[seat.studentId])].filter(Boolean).join(', ') : 'Available'}
                            >
                              <div className="d-flex justify-content-between align-items-center flex-wrap gap-1">
                                <span className="fw-semibold small seat-code text-white">
                                  H{seat.hallNumber}-S{String(seat.seatNumber).padStart(2, '0')}
                                  {seat.accessible && (
                                    <span className="ms-2 badge badge-accessible">
                                      <i className="bi bi-universal-access" aria-label="Accessible" />
                                    </span>
                                  )}
                                </span>

                                <div className="d-flex align-items-center gap-1">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-teal py-0 px-2"
                                    onClick={() => startEditSeat(seat)}
                                    title="Edit seat"
                                    disabled={disabled}
                                  >
                                    <i className="bi bi-pencil" style={{ fontSize: '0.75rem' }} />
                                  </button>

                                  {seat.occupied ? (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-warning py-0 px-2"
                                      onClick={() => onCancelSeat(seat.studentId, seat.studentName)}
                                      title={`Cancel ${seat.studentName}`}
                                      disabled={disabled}
                                    >
                                      <i className="bi bi-person-dash" style={{ fontSize: '0.75rem' }} />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger py-0 px-2"
                                      onClick={() =>
                                        handleDeleteSeatClick(seat.hallNumber, seat.seatNumber)
                                      }
                                      title="Delete seat"
                                      disabled={disabled}
                                    >
                                      <i className="bi bi-trash" style={{ fontSize: '0.75rem' }} />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="small mt-2 pt-1 text-muted-slate">
                                {seat.occupied ? (
                                  <div className="lh-sm">
                                    <div className="fw-bold text-white text-truncate" title={seat.studentName}>
                                      {seat.studentName}
                                    </div>
                                    <div className="font-mono mt-1" style={{ fontSize: '0.7rem' }}>
                                      ID #{seat.studentId}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-teal">Available seat</span>
                                )}
                              </div>

                              {isEditingThisSeat && (
                                <form onSubmit={saveEditSeat} className="mt-2 pt-2 border-top border-secondary">
                                  <div className="row g-2 align-items-center mb-2">
                                    <div className="col-5">
                                      <input
                                        type="number"
                                        min="1"
                                        className="form-control form-control-sm form-control-dark"
                                        value={editingSeat.newSeatNumber}
                                        onChange={(e) =>
                                          setEditingSeat({
                                            ...editingSeat,
                                            newSeatNumber: e.target.value
                                          })
                                        }
                                        required
                                      />
                                    </div>
                                    <div className="col-7">
                                      <div className="form-check form-switch mb-0">
                                        <input
                                          className="form-check-input"
                                          type="checkbox"
                                          id={`acc-seat-${seat.hallNumber}-${seat.seatNumber}`}
                                          checked={editingSeat.accessible}
                                          onChange={(e) =>
                                            setEditingSeat({
                                              ...editingSeat,
                                              accessible: e.target.checked
                                            })
                                          }
                                        />
                                        <label
                                          className="form-check-label small"
                                          htmlFor={`acc-seat-${seat.hallNumber}-${seat.seatNumber}`}
                                        >
                                          Accessible
                                        </label>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-sm btn-teal flex-grow-1">
                                      Save Seat
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-light"
                                      onClick={() => setEditingSeat(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
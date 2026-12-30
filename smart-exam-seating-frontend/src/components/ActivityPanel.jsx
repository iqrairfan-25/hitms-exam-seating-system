import React, { useEffect, useMemo, useState } from 'react';
import { seatingApi } from '../api/seatingApi';
import { confirmAction } from './ConfirmModal';

const NAMES = [
  'Aisha Khan', 'Bilal Memon', 'Chandni Rao', 'Danish Ali',
  'Erum Shaikh', 'Farhan Qureshi', 'Gul Hassan', 'Hira Soomro',
  'Imran Baloch', 'Javeria Ansari', 'Kashif Laghari', 'Laiba Siddiqui'
];

function parseLine(line, idx) {
  const parts = line.split('|');
  const [type, a = '', b = '', c = ''] = parts;

  if (type === 'REGISTER') {
    const isAcc = c === 'true';
    return {
      idx,
      raw: line,
      type,
      category: 'REGISTER',
      tag: 'Registered',
      icon: 'bi-person-plus-fill',
      title: b || `Student #${a}`,
      subtitle: `Assigned or queued under ID ${a}`,
      chips: [
        { label: `ID #${a}`, tone: 'mono' },
        { label: isAcc ? 'Accessible' : 'Ordinary', tone: isAcc ? 'sky' : 'neutral' }
      ]
    };
  }
  if (type === 'CANCEL') {
    return {
      idx,
      raw: line,
      type,
      category: 'CANCEL',
      tag: 'Cancelled',
      icon: 'bi-person-dash-fill',
      title: `Student #${a} withdrawn`,
      subtitle: 'Seat released to next compatible student in waitlist',
      chips: [{ label: `ID #${a}`, tone: 'rose' }]
    };
  }
  if (type === 'ADD_HALL') {
    return {
      idx,
      raw: line,
      type,
      category: 'HALL',
      tag: 'Hall Added',
      icon: 'bi-building-add',
      title: `Hall ${a} created`,
      subtitle: `${b || 0} ordinary · ${c || 0} accessible seats configured`,
      chips: [{ label: `Hall ${a}`, tone: 'cobalt' }]
    };
  }
  if (type === 'UPDATE_HALL') {
    return {
      idx,
      raw: line,
      type,
      category: 'HALL',
      tag: 'Hall Updated',
      icon: 'bi-building-gear',
      title: `Hall ${a} edited`,
      subtitle: 'Hall capacity or metadata updated',
      chips: [{ label: `Hall ${a}`, tone: 'cobalt' }]
    };
  }
  if (type === 'DELETE_HALL') {
    return {
      idx,
      raw: line,
      type,
      category: 'HALL',
      tag: 'Hall Removed',
      icon: 'bi-building-x',
      title: `Hall ${a} deleted`,
      subtitle: 'Removed from active examination layout',
      chips: [{ label: `Hall ${a}`, tone: 'rose' }]
    };
  }
  if (type === 'UPDATE_SEAT') {
    return {
      idx,
      raw: line,
      type,
      category: 'SEAT',
      tag: 'Seat Edited',
      icon: 'bi-pencil-square',
      title: `Seat ${b} in Hall ${a}`,
      subtitle: c && c !== b ? `Renumbered to seat ${c}` : 'Seat category or attributes modified',
      chips: [
        { label: `Hall ${a}`, tone: 'amber' },
        { label: c && c !== b ? `${b} → ${c}` : `Seat ${b}`, tone: 'mono' }
      ]
    };
  }
  if (type === 'DELETE_SEAT') {
    return {
      idx,
      raw: line,
      type,
      category: 'SEAT',
      tag: 'Seat Removed',
      icon: 'bi-trash3-fill',
      title: `Seat ${b} removed`,
      subtitle: `Deleted from Hall ${a}`,
      chips: [
        { label: `Hall ${a}`, tone: 'rose' },
        { label: `Seat ${b}`, tone: 'mono' }
      ]
    };
  }
  return {
    idx,
    raw: line,
    type: 'UPDATE_SEAT',
    category: 'SEAT',
    tag: 'Update',
    icon: 'bi-activity',
    title: line,
    subtitle: 'Recorded system event',
    chips: []
  };
}

const CHIP_STYLES = {
  mono: { background: 'var(--surface-3)', color: 'var(--text)', border: '1px solid var(--line-strong)' },
  sky: { background: 'var(--sky-soft)', color: 'var(--sky)', border: '1px solid rgba(3,105,161,0.28)' },
  neutral: { background: 'var(--surface)', color: 'var(--muted)', border: '1px solid var(--line)' },
  rose: { background: 'var(--rose-soft)', color: 'var(--rose)', border: '1px solid rgba(190,18,60,0.28)' },
  cobalt: { background: 'var(--cobalt-soft)', color: 'var(--cobalt)', border: '1px solid rgba(29,78,216,0.28)' },
  amber: { background: 'var(--amber-soft)', color: 'var(--amber)', border: '1px solid rgba(217,119,6,0.28)' }
};

export default function ActivityPanel({ version, onUndo, onChanged }) {
  const [lines, setLines] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    seatingApi.getActivity().then(setLines).catch(() => setLines(null));
  }, [version]);

  const events = useMemo(
    () => (lines ? lines.map((line, i) => parseLine(line, i)) : []),
    [lines]
  );

  const counts = useMemo(() => {
    const c = { ALL: events.length, REGISTER: 0, CANCEL: 0, HALL: 0, SEAT: 0 };
    events.forEach((ev) => {
      if (c[ev.category] !== undefined) c[ev.category]++;
    });
    return c;
  }, [events]);

  const filtered = filter === 'ALL' ? events : events.filter((ev) => ev.category === filter);
  const total = counts.ALL || 1;

  const seed = async () => {
    if (
      !(await confirmAction({
        title: 'Add sample students?',
        message: '12 sample students (IDs 9001 to 9012) will be registered in this session.',
        action: 'Add samples',
        tone: 'btn-teal'
      }))
    ) {
      return;
    }
    setBusy(true);
    let added = 0;
    for (const [i, name] of NAMES.entries()) {
      try {
        await seatingApi.registerStudent({ id: 9001 + i, name, needsAccessible: i % 4 === 3 });
        added++;
        await seatingApi
          .saveGroup(9001 + i, { course: ['CS', 'SE', 'IT'][i % 3], section: i < 6 ? 'A' : 'B' })
          .catch(() => {});
      } catch {
        /* skip existing */
      }
    }
    setStatus(`${added} sample students added.`);
    await onChanged();
    setBusy(false);
  };

  const reset = async () => {
    if (
      !(await confirmAction({
        title: 'Reset this session?',
        message:
          'All registrations and hall changes in the active session are cleared. A backup file stays on the server.',
        action: 'Reset session'
      }))
    ) {
      return;
    }
    try {
      await seatingApi.reset();
      setStatus('Session reset.');
      await onChanged();
    } catch (err) {
      setStatus(err.message);
    }
  };

  const filters = [
    { key: 'ALL', label: 'All Events', color: 'var(--navy)', icon: 'bi-layers-fill' },
    { key: 'REGISTER', label: 'Registrations', color: 'var(--emerald)', icon: 'bi-person-plus-fill' },
    { key: 'CANCEL', label: 'Cancellations', color: 'var(--rose)', icon: 'bi-person-dash-fill' },
    { key: 'HALL', label: 'Hall Edits', color: 'var(--cobalt)', icon: 'bi-building' },
    { key: 'SEAT', label: 'Seat Edits', color: 'var(--amber)', icon: 'bi-grid-3x3-gap-fill' }
  ];

  return (
    <section className="card panel-card mt-4">
      <div className="card-header d-flex flex-wrap gap-2 align-items-center">
        <div className="d-flex align-items-center gap-2 me-auto">
          <div
            className="kpi-icon-tile"
            style={{ width: 38, height: 38, background: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            <i className="bi bi-clock-history" />
          </div>
          <div>
            <div className="font-display fw-bold fs-5 lh-sm">Recent Activity Feed</div>
            <div className="small text-muted-slate">
              Live visual timeline of every registration, release &amp; layout update
            </div>
          </div>
        </div>

        <button type="button" className="btn btn-sm btn-gold" onClick={seed} disabled={busy}>
          <i className="bi bi-stars me-1" />
          {busy ? 'Adding...' : 'Add Sample Data'}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-teal"
          onClick={onUndo}
          disabled={busy || !lines?.length}
        >
          <i className="bi bi-arrow-counterclockwise me-1" />
          Undo Last
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={reset}
          disabled={busy || !lines}
        >
          <i className="bi bi-arrow-repeat me-1" />
          Reset Session
        </button>
      </div>

      <div className="card-body p-3 p-lg-4">
        {status && (
          <div className="alert alert-info py-2 small d-flex align-items-center gap-2" role="status">
            <i className="bi bi-info-circle-fill" />
            {status}
          </div>
        )}

        {!lines && (
          <div className="text-center py-4 text-muted-slate">
            <i className="bi bi-plug fs-2 d-block mb-2 opacity-50" />
            Activity feed and undo require the running backend server.
          </div>
        )}

        {lines && lines.length > 0 && (
          <>
            {/* Visual Activity Distribution Bar */}
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center small mb-2">
                <span className="fw-semibold text-muted-slate">Activity Mix</span>
                <span className="font-mono text-muted-slate">{counts.ALL} recent events</span>
              </div>
              <div className="act-dist-bar" role="img" aria-label="Activity breakdown bar">
                {counts.REGISTER > 0 && (
                  <div
                    className="act-dist-seg"
                    style={{ width: `${(counts.REGISTER / total) * 100}%`, background: 'var(--emerald)' }}
                    title={`Registrations: ${counts.REGISTER}`}
                  />
                )}
                {counts.CANCEL > 0 && (
                  <div
                    className="act-dist-seg"
                    style={{ width: `${(counts.CANCEL / total) * 100}%`, background: 'var(--rose)' }}
                    title={`Cancellations: ${counts.CANCEL}`}
                  />
                )}
                {counts.HALL > 0 && (
                  <div
                    className="act-dist-seg"
                    style={{ width: `${(counts.HALL / total) * 100}%`, background: 'var(--cobalt)' }}
                    title={`Hall Edits: ${counts.HALL}`}
                  />
                )}
                {counts.SEAT > 0 && (
                  <div
                    className="act-dist-seg"
                    style={{ width: `${(counts.SEAT / total) * 100}%`, background: 'var(--amber)' }}
                    title={`Seat Edits: ${counts.SEAT}`}
                  />
                )}
              </div>
            </div>

            {/* Interactive Filter Pills */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`act-stat-pill ${filter === f.key ? 'active' : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  <i className={`bi ${f.icon}`} style={{ color: f.color }} />
                  <span className="small fw-semibold">{f.label}</span>
                  <span
                    className="font-mono small fw-bold px-2 py-0 rounded-pill"
                    style={{ background: 'var(--surface-3)', color: 'var(--text)' }}
                  >
                    {counts[f.key]}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {lines?.length === 0 && (
          <div className="text-center py-5 rounded-4" style={{ background: 'var(--surface-2)', border: '1px dashed var(--line-strong)' }}>
            <i className="bi bi-journal-text fs-1 text-teal opacity-75 d-block mb-2" />
            <div className="font-display fw-bold fs-5 mb-1">No activity recorded yet</div>
            <p className="small text-muted-slate mb-3">
              Register a student or load sample data to see the live timeline light up.
            </p>
            <button type="button" className="btn btn-sm btn-gold" onClick={seed} disabled={busy}>
              <i className="bi bi-stars me-1" /> Load 12 Sample Students
            </button>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="act-timeline">
            {filtered.map((ev, displayIdx) => (
              <div key={`${ev.idx}-${ev.raw}`} className="act-item">
                <div className={`act-node ${ev.type}`} aria-hidden="true">
                  <i className={`bi ${ev.icon}`} />
                </div>

                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <span className={`act-type-tag ${ev.category}`}>{ev.tag}</span>
                    <span className="fw-bold">{ev.title}</span>
                  </div>
                  <div className="small text-muted-slate">{ev.subtitle}</div>
                  {ev.chips.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      {ev.chips.map((ch, i) => (
                        <span
                          key={i}
                          className="font-mono px-2 py-0 rounded-pill"
                          style={{ fontSize: '0.7rem', fontWeight: 600, ...CHIP_STYLES[ch.tone] }}
                        >
                          {ch.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="font-mono small text-muted-slate flex-shrink-0 text-end">
                  {displayIdx === 0 && filter === 'ALL' ? (
                    <span className="badge rounded-pill" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                      Latest
                    </span>
                  ) : (
                    `#${ev.idx + 1}`
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {lines?.length > 0 && filtered.length === 0 && (
          <div className="text-center py-4 small text-muted-slate">
            No events in this category yet.{' '}
            <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setFilter('ALL')}>
              Show all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

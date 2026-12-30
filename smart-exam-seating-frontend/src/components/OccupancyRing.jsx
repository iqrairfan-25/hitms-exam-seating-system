import React from 'react';

export default function OccupancyRing({ used, total, label, color = 'var(--emerald)' }) {
  const percent = total ? Math.round((used / total) * 100) : 0;
  return (
    <div className="d-flex align-items-center gap-3">
      <div className="position-relative flex-shrink-0" style={{ width: 68, height: 68 }}>
        <svg
          width="68"
          height="68"
          viewBox="0 0 36 36"
          role="img"
          aria-label={`${label}: ${percent}% occupied`}
        >
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth="3.6"
          />
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            stroke={color}
            strokeWidth="3.6"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${percent} 100`}
            transform="rotate(-90 18 18)"
            style={{ transition: 'stroke-dasharray 0.55s ease' }}
          />
        </svg>
        <div
          className="position-absolute top-50 start-50 translate-middle font-mono fw-bold"
          style={{ fontSize: '0.84rem', color: 'var(--text)' }}
        >
          {percent}%
        </div>
      </div>
      <div>
        <div className="fw-bold lh-sm">{label}</div>
        <div className="small text-muted-slate font-mono mt-1">
          {used} / {total} occupied
        </div>
      </div>
    </div>
  );
}

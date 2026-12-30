import React, { useState } from 'react';

export default function BlueprintReveal() {
  const [open, setOpen] = useState(() => !localStorage.getItem('seenIntro'));
  const [progress, setProgress] = useState(0);
  if (!open) return null;

  const enter = () => {
    localStorage.setItem('seenIntro', '1');
    setOpen(false);
  };
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onScroll = (e) => {
    const el = e.currentTarget;
    const next = el.scrollTop / (el.scrollHeight - el.clientHeight);
    if (next > 0.95) enter();
    else setProgress(next);
  };

  return (
    <div className="intro" onScroll={onScroll} role="dialog" aria-label="Welcome">
      <button type="button" className="btn btn-outline-secondary position-fixed top-0 end-0 m-3 z-3" onClick={enter}>Skip to Dashboard</button>
      <div className="intro-track">
        <div className="intro-stage" style={{ opacity: 1 - progress * 0.9 }}>
          <div className="intro-frame" aria-hidden="true" style={still ? undefined : { transform: `scale(${1 + progress * 5})` }}>
            <strong>HITMS</strong>
            {Array.from({ length: 8 }, (_, i) => <span key={i} />)}
          </div>
          <h1 className="fw-bold">HITMS Examination Seating System</h1>
          <p>Hyderabad Institute for Technology and Management Sciences</p>
          <button type="button" className="btn btn-teal btn-lg" onClick={enter}>Enter Console</button>
          <small>or scroll to continue</small>
        </div>
      </div>
    </div>
  );
}

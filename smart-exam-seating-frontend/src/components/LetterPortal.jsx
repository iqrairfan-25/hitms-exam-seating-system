import React, { useEffect, useRef, useState } from 'react';

export default function LetterPortal({ open, onClose }) {
  const [progress, setProgress] = useState(0);
  const scrollerRef = useRef(null);

  useEffect(() => {
    if (open && scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
      setProgress(0);
    }
  }, [open]);

  if (!open) return null;

  const still =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    const next = Math.min(1, Math.max(0, el.scrollTop / max));
    if (next >= 0.94) {
      onClose();
    } else {
      setProgress(next);
    }
  };

  // Dramatic exponential zoom so scrolling dives directly through the letter window
  const zoomScale = still ? 1 : 1 + Math.pow(progress, 1.8) * 14;
  const wordOpacity = still ? 1 : progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.25) : 1;
  const captionOpacity = still ? 1 : Math.max(0, 1 - progress * 3.1);

  return (
    <div
      ref={scrollerRef}
      className="lp-overlay"
      onScroll={handleScroll}
      role="dialog"
      aria-modal="true"
      aria-label="HITMS Letter Portal"
    >
      <button type="button" className="lp-skip" onClick={onClose}>
        Skip to Console <i className="bi bi-arrow-right ms-1" />
      </button>

      <div className="lp-track">
        <div className="lp-sticky">
          <div className="lp-blueprint-grid" aria-hidden="true" />

          <div
            className="lp-eyebrow"
            style={{ opacity: captionOpacity, transition: 'opacity 0.1s linear' }}
          >
            <i className="bi bi-compass" />
            Examination Operations Console
          </div>

          <div
            className="lp-portal-word"
            style={{
              transform: `scale(${zoomScale})`,
              opacity: wordOpacity
            }}
            aria-label="HITMS"
          >
            <span className="lp-portal-letter">H</span>
            <span className="lp-portal-window" aria-hidden="true">
              <div className="lp-window-inner">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="lp-mini-desk" />
                ))}
              </div>
            </span>
            <span className="lp-portal-letter">T</span>
            <span className="lp-portal-letter">M</span>
            <span className="lp-portal-letter">S</span>
          </div>

          <div
            className="lp-caption"
            style={{
              opacity: captionOpacity,
              transform: `translateY(${progress * 28}px)`
            }}
          >
            <h2>Every student. Every seat.</h2>
            <p>
              Hyderabad Institute for Technology and Management Sciences — live hall mapping,
              roster intelligence, and session control inside one editorial workspace.
            </p>
            <button type="button" className="btn btn-gold btn-lg px-4 py-2 shadow" onClick={onClose}>
              <i className="bi bi-door-open me-2" />
              Enter Console
            </button>
            <div className="d-block">
              <span className="lp-scroll-cue">
                <i className="bi bi-mouse" /> Scroll through the portal
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="lp-progress-bar" style={{ width: `${Math.round(progress * 100)}%` }} />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';

let openDialog;
export const confirmAction = (options) =>
  new Promise((resolve) => openDialog({ ...options, resolve }));

export default function ConfirmModal() {
  const [request, setRequest] = useState(null);
  const ref = useRef(null);
  useEffect(() => { openDialog = setRequest; }, []);
  useEffect(() => { if (request) ref.current.showModal(); }, [request]);
  if (!request) return null;
  const close = (answer) => { request.resolve(answer); setRequest(null); };
  return (
    <dialog ref={ref} className="confirm" onCancel={() => close(false)} aria-labelledby="confirm-title">
      <h2 id="confirm-title" className="h5 fw-bold">{request.title}</h2>
      <div className="mb-3">{request.message}</div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-outline-secondary" autoFocus onClick={() => close(false)}>{request.cancel || 'Keep it'}</button>
        <button type="button" className={`btn ${request.tone || 'btn-danger'}`} onClick={() => close(true)}>{request.action}</button>
      </div>
    </dialog>
  );
}

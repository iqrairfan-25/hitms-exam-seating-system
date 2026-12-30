import React, { useState } from 'react';
import { seatingApi } from '../api/seatingApi';
import { downloadCsv } from '../utils/documents';

function parse(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (/^\s*"?id"?\s*,/i.test(lines[0] || '')) lines.shift();
  const seen = new Set();
  return lines.map((line) => {
    const [id = '', name = '', flag = '', course = '', section = ''] = line
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((v) => v.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    const access = flag.toLowerCase();
    let error = '';
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) error = 'ID must be a positive whole number';
    else if (seen.has(id)) error = 'ID repeats in this file';
    else if (!name) error = 'Name is missing';
    else if (!['', 'true', 'false', 'yes', 'no'].includes(access)) error = 'needsAccessible must be true or false';
    seen.add(id);
    return { id, name, course, section, needsAccessible: access === 'true' || access === 'yes', error };
  });
}

export default function BulkCsvImport({ onDone, disabled }) {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = rows.filter((r) => !r.error && !r.result);
  const seatedCount = rows.filter((r) => r.result && r.result.startsWith('Hall')).length;
  const waitCount = rows.filter((r) => r.result && r.result.startsWith('Waiting')).length;
  const errorCount = rows.filter((r) => r.error).length;

  const read = async (file) => {
    if (!file || busy) return;
    setSummary('');
    setRows(parse(await file.text()));
  };

  const downloadSample = () =>
    downloadCsv('sample-students.csv', [
      ['id', 'name', 'needsAccessible', 'course', 'section'],
      [2001, 'Amina Tariq', false, 'CS', 'A'],
      [2002, 'Hamza Siddiqui', true, 'SE', 'B'],
      [2003, 'Sana Mirza', false, 'IT', 'A']
    ]);

  const run = async () => {
    setBusy(true);
    const next = [...rows];
    let seated = 0, waiting = 0, failed = 0;
    for (let i = 0; i < next.length; i++) {
      const row = next[i];
      if (row.error || row.result) continue;
      try {
        const { student } = await seatingApi.registerStudent({
          id: Number(row.id),
          name: row.name,
          needsAccessible: row.needsAccessible
        });
        let note = '';
        if (row.course || row.section) {
          await seatingApi
            .saveGroup(student.id, { course: row.course, section: row.section })
            .catch(() => {
              note = ' (course and section not saved)';
            });
        }
        const assigned = student.status === 'ASSIGNED';
        assigned ? seated++ : waiting++;
        next[i] = {
          ...row,
          result: assigned ? `Hall ${student.hallNumber}, seat ${student.seatNumber}` : 'Waiting list'
        };
        next[i].result += note;
      } catch (err) {
        failed++;
        next[i] = { ...row, error: err.message };
      }
      setRows([...next]);
    }
    setSummary(`${seated} seated, ${waiting} waiting, ${failed} failed.`);
    await onDone();
    setBusy(false);
  };

  return (
    <div className="card panel-card mt-4">
      <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <div
            className="kpi-icon-tile"
            style={{ width: 38, height: 38, background: 'var(--cobalt-soft)', color: 'var(--cobalt)' }}
          >
            <i className="bi bi-file-earmark-arrow-up-fill" />
          </div>
          <div>
            <div className="font-display fw-bold fs-5 lh-sm">Bulk CSV Roster Import</div>
            <div className="small text-muted-slate">
              Upload multiple students at once — columns: id, name, needsAccessible, course, section
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-outline-teal" onClick={downloadSample}>
          <i className="bi bi-download me-1" /> Sample CSV
        </button>
      </div>

      <div className="card-body p-3 p-lg-4">
        <label
          className="drop d-block"
          style={{ cursor: 'pointer' }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            read(e.dataTransfer.files[0]);
          }}
        >
          <i className="bi bi-cloud-arrow-up-fill fs-1 text-teal d-block mb-2" />
          <div className="fw-bold mb-1">Drop a CSV file here or click to browse</div>
          <div className="small text-muted-slate mb-3">
            Validates duplicate IDs and accessibility flags automatically before importing
          </div>
          <input
            type="file"
            accept=".csv"
            className="form-control mx-auto"
            style={{ maxWidth: 420 }}
            disabled={busy}
            onChange={(e) => {
              read(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </label>

        {rows.length > 0 && (
          <>
            <div className="d-flex flex-wrap gap-2 mt-4 mb-2">
              <span className="status-badge" style={{ background: 'var(--surface-3)', color: 'var(--text)' }}>
                {valid.length} Ready
              </span>
              <span className="status-badge status-ASSIGNED">{seatedCount} Seated</span>
              <span className="status-badge status-WAITING">{waitCount} Waiting</span>
              <span className="status-badge status-WITHDRAWN">{errorCount} Errors</span>
            </div>

            <div className="table-responsive my-3 rounded-3 border" style={{ maxHeight: 320, borderColor: 'var(--line)' }}>
              <table className="table table-dark-custom table-hover table-sm mb-0 align-middle">
                <thead>
                  <tr>
                    <th className="ps-3">ID</th>
                    <th>Student</th>
                    <th>Category</th>
                    <th className="pe-3">Status / Result</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td className="ps-3 fw-semibold">#{r.id}</td>
                      <td>
                        <div className="fw-semibold">{r.name}</div>
                        {(r.course || r.section) && (
                          <div className="small text-muted-slate">
                            {[r.course, r.section].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${r.needsAccessible ? 'badge-accessible' : 'badge-ordinary'}`}>
                          {r.needsAccessible ? 'Accessible' : 'Ordinary'}
                        </span>
                      </td>
                      <td className={`pe-3 small fw-semibold ${r.error ? 'text-danger' : ''}`}>
                        {r.error || r.result || 'Ready'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              className="btn btn-teal px-4"
              onClick={run}
              disabled={busy || disabled || !valid.length}
            >
              <i className="bi bi-upload me-2" />
              {busy ? 'Importing...' : `Import ${valid.length} Students`}
            </button>
          </>
        )}

        {summary && (
          <div className="alert alert-info mt-3 mb-0 py-2 small" role="status">
            <i className="bi bi-check-circle-fill me-2" />
            {summary}
          </div>
        )}
      </div>
    </div>
  );
}

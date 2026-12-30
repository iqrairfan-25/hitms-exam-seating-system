import { activeSession } from '../api/seatingApi';

const esc = (v) => String(v).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function downloadCsv(filename, rows) {
  // A leading quote stops spreadsheets from running a cell as a formula.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const blob = new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function print(title, body) {
  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(`<title>${esc(title)}</title><style>body{font-family:system-ui;color:#000;margin:24px}
    table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:10px;text-align:left}
    section{break-after:page}section:last-child{break-after:auto}</style>${body}`);
  win.document.close();
  win.focus();
  win.print();
}

const heading = () => `<h2>Hyderabad Institute for Technology and Management Sciences</h2><p>${esc(activeSession.label)}</p>`;

export function printAttendance(halls) {
  const pages = halls.map((hall) => {
    const rows = hall.seats.filter((s) => s.occupied).map((s) =>
      `<tr><td>H${hall.hallNumber}-S${s.seatNumber}</td><td>${s.studentId}</td><td>${esc(s.studentName)}</td><td style="width:35%"></td></tr>`);
    return rows.length
      ? `<section>${heading()}<h3>Attendance sheet, Hall ${hall.hallNumber}</h3><table><tr><th>Seat</th><th>Student ID</th><th>Name</th><th>Signature</th></tr>${rows.join('')}</table></section>`
      : '';
  }).join('');
  print('Attendance sheets', pages || '<p>No students are seated.</p>');
}

export function printSeatSlip(s) {
  print(`Seat slip ${s.id}`, `${heading()}<h3>Examination seat slip</h3><table>
    <tr><th>Student ID</th><td>${s.id}</td></tr><tr><th>Name</th><td>${esc(s.name)}</td></tr>
    <tr><th>Hall</th><td>${s.hallNumber}</td></tr><tr><th>Seat</th><td>${s.seatNumber}</td></tr></table>`);
}

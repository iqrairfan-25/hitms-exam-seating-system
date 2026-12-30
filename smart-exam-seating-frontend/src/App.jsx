import React, { useCallback, useEffect, useRef, useState } from 'react';
import { activeSession, getAdminToken, seatingApi, setAdminToken, switchSession } from './api/seatingApi';
import ConfirmModal, { confirmAction } from './components/ConfirmModal';
import BulkCsvImport from './components/BulkCsvImport';
import SessionsPage, { sessionName } from './components/SessionsPage';
import ActivityPanel from './components/ActivityPanel';
import LetterPortal from './components/LetterPortal';
import AdminLoginGate from './components/AdminLoginGate';
import Sidebar from './components/Sidebar';
import HeroOverview from './components/HeroOverview';
import RegisterStudentCard from './components/RegisterStudentCard';
import LookupCancelCard from './components/LookupCancelCard';
import HallSeatingMap from './components/HallSeatingMap';
import RosterTabsCard from './components/RosterTabsCard';

const PAGE_TITLES = {
  dashboard: 'Dashboard Overview',
  sessions: 'Exam Sessions & Scheduling',
  register: 'Student Registration & CSV Import',
  lookup: 'Student Lookup & Digital Seat Slip',
  'seating-map': 'Live Seating Map',
  roster: 'Examination Roster & Waiting Lists'
};

function formatTimer(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(() => !localStorage.getItem('seenPortal'));

  // Admin Authorization & Session Timer state
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [idleTimeoutSeconds, setIdleTimeoutSeconds] = useState(900);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [expiredNotice, setExpiredNotice] = useState(false);
  const lastHeartbeatRef = useRef(0);

  const [isOnline, setIsOnline] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [halls, setHalls] = useState([]);
  const [groups, setGroups] = useState({});
  const [activeTab, setActiveTab] = useState('registration');
  const [roster, setRoster] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [sessions, setSessions] = useState(null);

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Verify existing admin token on page load
  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setAuthReady(true);
      return;
    }
    seatingApi
      .checkAdminStatus()
      .then((res) => {
        setAdminUser({ username: res.username, role: res.role || 'ADMIN' });
        const timeout = res.idleTimeoutSeconds || 900;
        setIdleTimeoutSeconds(timeout);
        setRemainingSeconds(res.remainingSeconds || timeout);
      })
      .catch(() => {
        setAdminToken('');
        setAdminUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  // Countdown tick for admin session timer
  useEffect(() => {
    if (!adminUser) return undefined;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setAdminToken('');
          setAdminUser(null);
          setExpiredNotice(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [adminUser]);

  // Reset inactivity timer on any user interaction while signed in
  useEffect(() => {
    if (!adminUser) return undefined;
    const onActivity = () => {
      setRemainingSeconds(idleTimeoutSeconds);
      const now = Date.now();
      if (now - lastHeartbeatRef.current >= 60000) {
        lastHeartbeatRef.current = now;
        seatingApi.heartbeatAdmin().catch((err) => {
          if (err?.status === 401) {
            setAdminToken('');
            setAdminUser(null);
            setExpiredNotice(true);
          }
        });
      }
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
    };
  }, [adminUser, idleTimeoutSeconds]);

  const handleAuthenticated = ({ username, role, idleTimeoutSeconds: timeout }) => {
    const secs = timeout || 900;
    setExpiredNotice(false);
    setAdminUser({ username, role });
    setIdleTimeoutSeconds(secs);
    setRemainingSeconds(secs);
    lastHeartbeatRef.current = Date.now();
  };

  const handleLogout = async () => {
    await seatingApi.logoutAdmin().catch(() => {});
    setAdminToken('');
    setAdminUser(null);
    setRemainingSeconds(0);
    setExpiredNotice(false);
  };

  const closePortal = () => {
    localStorage.setItem('seenPortal', '1');
    setPortalOpen(false);
  };

  const loadSessions = useCallback(async () => {
    try {
      const list = await seatingApi.getSessions();
      const current = list.find((s) => s.id === activeSession.id);
      if (!current) return switchSession('default');
      activeSession.label = sessionName(current);
      setSessions(list);
    } catch {
      setSessions(null);
    }
  }, []);

  useEffect(() => {
    if (adminUser) loadSessions();
  }, [adminUser, loadSessions]);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const timer = setTimeout(() => setToastMsg(null), 8000);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const loadRosterForTab = useCallback(async (tab) => {
    setRosterLoading(true);
    try {
      let data = [];
      if (tab === 'registration') data = await seatingApi.getAllStudents();
      else if (tab === 'sorted') data = await seatingApi.getSortedBySurname();
      else if (tab === 'waitOrdinary') data = await seatingApi.getWaitingList(false);
      else if (tab === 'waitAccessible') data = await seatingApi.getWaitingList(true);
      setRoster(data);
    } catch {
      setRoster([]);
    } finally {
      setRosterLoading(false);
    }
  }, []);

  const refreshAll = useCallback(
    async (tabOverride) => {
      const targetTab = tabOverride || activeTab;
      try {
        const [dashData, seatData] = await Promise.all([
          seatingApi.getDashboard(),
          seatingApi.getSeats()
        ]);
        setDashboard(dashData);
        setHalls(seatData);
        setGroups(await seatingApi.getGroups().catch(() => ({})));
        setIsOnline(true);
        await loadRosterForTab(targetTab);
      } catch {
        setIsOnline(false);
      } finally {
        setLoaded(true);
      }
    },
    [activeTab, loadRosterForTab]
  );

  useEffect(() => {
    if (adminUser) refreshAll();
  }, [adminUser, refreshAll]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    loadRosterForTab(tab);
  };

  const handleRegister = async (payload) => {
    const { course, section, ...student } = payload;
    const res = await seatingApi.registerStudent(student);
    if (course || section) {
      await seatingApi.saveGroup(student.id, { course, section }).catch(() => {
        res.message += ' Course and section were not saved.';
      });
    }
    await refreshAll();
    setToastMsg({ type: 'success', undo: true, text: `Registered ${student.name}.` });
    return res;
  };

  const handleAddHall = async (payload) => {
    const created = await seatingApi.addHall(payload);
    await refreshAll();
    return created;
  };

  const handleUpdateHall = async (hallNumber, payload) => {
    const updated = await seatingApi.updateHall(hallNumber, payload);
    await refreshAll();
    return updated;
  };

  const handleDeleteHall = async (hallNumber) => {
    await seatingApi.deleteHall(hallNumber);
    setToastMsg({ type: 'info', undo: true, text: `Hall ${hallNumber} deleted.` });
    await refreshAll();
  };

  const handleUpdateSeat = async (hallNumber, seatNumber, payload) => {
    const updated = await seatingApi.updateSeat(hallNumber, seatNumber, payload);
    await refreshAll();
    return updated;
  };

  const handleDeleteSeat = async (hallNumber, seatNumber) => {
    await seatingApi.deleteSeat(hallNumber, seatNumber);
    setToastMsg({ type: 'info', undo: true, text: `Seat ${seatNumber} deleted.` });
    await refreshAll();
  };

  const handleCancelById = async (id, name) => {
    const confirmed = await confirmAction({
      title: 'Cancel this registration?',
      message: `${name || 'Student'} (ID ${id}) will be withdrawn. Any seat they hold goes to the next compatible waiting student.`,
      action: 'Cancel registration'
    });
    if (!confirmed) return null;
    const res = await seatingApi.cancelStudent(id);
    const extra = res.reassignedStudent
      ? ` Reassigned seat to ${res.reassignedStudent.name} (#${res.reassignedStudent.id}).`
      : '';
    setToastMsg({ type: 'info', undo: true, text: `${res.message}${extra}` });
    await refreshAll();
    return res;
  };

  const handleUndo = async () => {
    const ok = await confirmAction({
      title: 'Undo the last action?',
      message: 'The most recent registration, cancellation, or hall/seat change in this session will be reversed.',
      action: 'Undo'
    });
    if (!ok) return;
    try {
      await seatingApi.undo();
      setToastMsg({ type: 'success', text: 'Last action undone.' });
    } catch (err) {
      setToastMsg({ type: 'danger', text: err.message });
    }
    await refreshAll();
  };

  const handleValidate = async () => {
    setValidating(true);
    try {
      const lines = await seatingApi.validateSystem();
      setValidationResult(lines);
    } catch (err) {
      setValidationResult([err.message]);
    } finally {
      setValidating(false);
    }
  };

  const timerTone =
    remainingSeconds <= 30 ? 'critical' : remainingSeconds <= 120 ? 'warning' : '';

  if (!authReady) {
    return null;
  }

  if (!adminUser) {
    return (
      <>
        <LetterPortal open={portalOpen} onClose={closePortal} />
        {!portalOpen && (
          <AdminLoginGate
            onAuthenticated={handleAuthenticated}
            expiredNotice={expiredNotice}
          />
        )}
      </>
    );
  }

  return (
    <div className="app-shell">
      <ConfirmModal />
      <LetterPortal open={portalOpen} onClose={closePortal} />
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenPortal={() => setPortalOpen(true)}
        adminUser={adminUser}
        onLogout={handleLogout}
      />

      <div className="main-area">
        <header className="topbar px-3 px-lg-4 py-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-lg-none"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <div>
              <div className="topbar-title">HITMS Examination Seating</div>
              <div className="small text-muted-slate">{PAGE_TITLES[activePage]}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Auto-lock Inactivity Timer */}
            <div
              className={`session-timer-pill ${timerTone}`}
              style={{ paddingRight: '0.78rem' }}
              title="Automatically locks after 15 minutes of inactivity. Any click, scroll, or key press resets it."
            >
              <i className="bi bi-shield-lock-fill" />
              <span>Idle · {formatTimer(remainingSeconds)}</span>
            </div>

            {sessions && (
              <select
                className="form-select form-select-sm w-auto mw-100 fw-semibold"
                aria-label="Exam session"
                value={activeSession.id}
                onChange={(e) => switchSession(e.target.value)}
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>{sessionName(s)}</option>
                ))}
              </select>
            )}

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              style={{ borderRadius: 10 }}
              onClick={handleUndo}
              disabled={!isOnline}
            >
              <i className="bi bi-arrow-counterclockwise me-1" />Undo
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              style={{ borderRadius: 10 }}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <i className={`bi ${theme === 'light' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`} />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-teal d-inline-flex align-items-center gap-1"
              onClick={handleValidate}
              disabled={validating || !isOnline}
            >
              <i className="bi bi-shield-check" />
              {validating ? 'Checking...' : 'Verify Records'}
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-1"
              onClick={() => refreshAll()}
            >
              <i className="bi bi-arrow-clockwise" />
              Refresh
            </button>
          </div>
        </header>

        <main className="container-fluid px-3 px-lg-4 py-4 flex-grow-1">
          {loaded && !isOnline && (
            <div className="alert alert-warning d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-exclamation-triangle-fill" />
              <div>
                <strong>Cannot reach backend at http://localhost:8080.</strong>{' '}
                Start the server with <code>.\mvnw.cmd spring-boot:run</code> and click Refresh.
              </div>
            </div>
          )}

          {toastMsg && (
            <div
              className={`alert alert-${toastMsg.type} alert-dismissible toast-stack shadow`}
              role="alert"
            >
              {toastMsg.text}
              {toastMsg.undo && (
                <button type="button" className="btn btn-sm btn-link alert-link" onClick={handleUndo}>
                  Undo
                </button>
              )}
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setToastMsg(null)}
              />
            </div>
          )}

          {validationResult && (
            <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
              <div className="fw-semibold mb-1">
                <i className="bi bi-shield-check me-1" />
                System Consistency Check
              </div>
              <ul className="mb-0 ps-3 small">
                {validationResult.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setValidationResult(null)}
              />
            </div>
          )}

          {!loaded && <div className="skeleton mb-4" role="status" aria-label="Loading" />}

          <div key={activePage} className="page-enter">
            {activePage === 'dashboard' && (
              <>
                <HeroOverview
                  dashboard={dashboard}
                  hallCount={halls.length}
                  halls={halls}
                  onNavigate={setActivePage}
                />
                <ActivityPanel version={dashboard} onUndo={handleUndo} onChanged={refreshAll} />
              </>
            )}

            {activePage === 'sessions' && (
              <SessionsPage sessions={sessions} onChanged={loadSessions} />
            )}

            {activePage === 'register' && (
              <>
                <RegisterStudentCard onRegister={handleRegister} disabled={!isOnline} />
                <BulkCsvImport onDone={refreshAll} disabled={!isOnline} />
              </>
            )}

            {activePage === 'lookup' && (
              <LookupCancelCard
                onSearch={seatingApi.searchStudent}
                onCancel={handleCancelById}
                disabled={!isOnline}
              />
            )}

            {activePage === 'seating-map' && (
              <HallSeatingMap
                groups={groups}
                halls={halls}
                onCancelSeat={handleCancelById}
                onAddHall={handleAddHall}
                onUpdateHall={handleUpdateHall}
                onDeleteHall={handleDeleteHall}
                onUpdateSeat={handleUpdateSeat}
                onDeleteSeat={handleDeleteSeat}
                disabled={!isOnline}
              />
            )}

            {activePage === 'roster' && (
              <RosterTabsCard
                onRegister={() => setActivePage('register')}
                groups={groups}
                halls={halls}
                activeTab={activeTab}
                onTabChange={handleTabChange}
                students={roster}
                onCancelStudent={handleCancelById}
                loading={rosterLoading}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
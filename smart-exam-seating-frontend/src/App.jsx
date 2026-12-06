import React, { useCallback, useEffect, useState } from 'react';
import { seatingApi } from './api/seatingApi';
import Sidebar from './components/Sidebar';
import HeroOverview from './components/HeroOverview';
import RegisterStudentCard from './components/RegisterStudentCard';
import LookupCancelCard from './components/LookupCancelCard';
import HallSeatingMap from './components/HallSeatingMap';
import RosterTabsCard from './components/RosterTabsCard';

const PAGE_TITLES = {
  dashboard: 'Dashboard Overview',
  register: 'Student Registration',
  lookup: 'Student Lookup & Cancellation',
  'seating-map': 'Live Seating Map',
  roster: 'Examination Roster'
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [halls, setHalls] = useState([]);
  const [activeTab, setActiveTab] = useState('registration');
  const [roster, setRoster] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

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
        setIsOnline(true);
        await loadRosterForTab(targetTab);
      } catch {
        setIsOnline(false);
      }
    },
    [activeTab, loadRosterForTab]
  );

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    loadRosterForTab(tab);
  };

  const handleRegister = async (payload) => {
    const res = await seatingApi.registerStudent(payload);
    await refreshAll();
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
    await refreshAll();
  };

  const handleUpdateSeat = async (hallNumber, seatNumber, payload) => {
    const updated = await seatingApi.updateSeat(hallNumber, seatNumber, payload);
    await refreshAll();
    return updated;
  };

  const handleDeleteSeat = async (hallNumber, seatNumber) => {
    await seatingApi.deleteSeat(hallNumber, seatNumber);
    await refreshAll();
  };

  const handleCancelById = async (id, name) => {
    if (name && !window.confirm(`Cancel registration for ${name} (ID ${id})?`)) {
      return null;
    }
    const res = await seatingApi.cancelStudent(id);
    const extra = res.reassignedStudent
      ? ` Reassigned seat to ${res.reassignedStudent.name} (#${res.reassignedStudent.id}).`
      : '';
    setToastMsg({ type: 'info', text: `${res.message}${extra}` });
    await refreshAll();
    return res;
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

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        isOnline={isOnline}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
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
              <div className="fw-bold text-white fs-5 lh-sm">
                HITMS Examination Seating System
              </div>
              <div className="small text-muted-slate">{PAGE_TITLES[activePage]}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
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
              style={{ borderColor: 'var(--border-subtle)', borderRadius: '10px' }}
              onClick={() => refreshAll()}
            >
              <i className="bi bi-arrow-clockwise" />
              Refresh
            </button>
          </div>
        </header>

        <main className="container-fluid px-3 px-lg-4 py-4 flex-grow-1">
          {!isOnline && (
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
              className={`alert alert-${toastMsg.type} alert-dismissible fade show mb-4`}
              role="alert"
            >
              {toastMsg.text}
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

          {activePage === 'dashboard' && (
            <HeroOverview
              dashboard={dashboard}
              hallCount={halls.length}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'register' && (
            <RegisterStudentCard onRegister={handleRegister} disabled={!isOnline} />
          )}

          {activePage === 'lookup' && (
            <LookupCancelCard
              onSearch={seatingApi.searchStudent}
              onCancel={(id) => handleCancelById(id)}
              disabled={!isOnline}
            />
          )}

          {activePage === 'seating-map' && (
            <HallSeatingMap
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
              activeTab={activeTab}
              onTabChange={handleTabChange}
              students={roster}
              onCancelStudent={handleCancelById}
              loading={rosterLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
}
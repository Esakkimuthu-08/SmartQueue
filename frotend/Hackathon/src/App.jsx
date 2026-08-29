import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity, LayoutDashboard, User, ChevronDown,
  Bell, Search, UserPlus, Stethoscope, Ticket,
  Menu, X
} from 'lucide-react';
import { patients } from './data/sampleData';
import PatientJourneyView from './components/PatientJourneyView';
import StaffDashboard from './components/StaffDashboard';
import BottleneckDetail from './components/BottleneckDetail';
import PatientRegistrationForm from './components/PatientRegistrationForm';
import DoctorRegistrationForm from './components/DoctorRegistrationForm';
import GetTokenForm from './components/GetTokenForm';
import { getBottlenecks } from './services/bottleneckService';
import { getDepartmentFlow } from './services/flowService';

// ─── View names ───────────────────────────────────────────────────────────────
const VIEWS = {
  STAFF:            'staff',
  PATIENT:          'patient',
  BOTTLENECK:       'bottleneck',
  REGISTER_PATIENT: 'register_patient',
  REGISTER_DOCTOR:  'register_doctor',
  GET_TOKEN:        'get_token',
};

// ─── Page title / subtitle config ────────────────────────────────────────────
const PAGE_TITLE = {
  [VIEWS.STAFF]:            'Flow Dashboard',
  [VIEWS.PATIENT]:          'Patient Journey Tracker',
  [VIEWS.REGISTER_PATIENT]: 'Register Patient',
  [VIEWS.REGISTER_DOCTOR]:  'Register Doctor',
  [VIEWS.GET_TOKEN]:        'Get Queue Token',
};

// ─── Polling interval (ms) ────────────────────────────────────────────────────
const POLL_INTERVAL = 30_000;

// ─── NavButton helper ─────────────────────────────────────────────────────────
function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        active
          ? 'bg-white text-blue-600 shadow-sm'
          : 'text-slate-500 hover:text-slate-700'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

export default function App() {
  // ── View / navigation state ───────────────────────────────────────────────
  const [view,            setView]           = useState(VIEWS.STAFF);
  const [selectedBottleneck, setSelectedBottleneck] = useState(null); // raw API bottleneck object
  const [selectedDeptName,   setSelectedDeptName]   = useState('');   // display name for breadcrumb
  const [mobileMenuOpen,  setMobileMenuOpen]  = useState(false);

  // ── Patient journey search ────────────────────────────────────────────────
  const [selectedPatient, setSelectedPatient] = useState(patients[0]);
  const [patientSearch,   setPatientSearch]   = useState('');

  // ── API data state ────────────────────────────────────────────────────────
  const [bottlenecks, setBottlenecks] = useState([]);
  const [flowData,    setFlowData]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [apiError,    setApiError]    = useState('');

  // ── Fetch dashboard data ──────────────────────────────────────────────────
  const fetchDashboardData = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    setApiError('');
    try {
      const [bns, flow] = await Promise.all([
        getBottlenecks(),
        getDepartmentFlow(),
      ]);
      setBottlenecks(Array.isArray(bns)  ? bns  : []);
      setFlowData(Array.isArray(flow) ? flow : []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setApiError('Unable to load queue data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchDashboardData(true);
  }, [fetchDashboardData]);

  // Auto-refresh every 30 s while on the staff dashboard views
  useEffect(() => {
    if (view !== VIEWS.STAFF && view !== VIEWS.BOTTLENECK) return;
    const id = setInterval(() => fetchDashboardData(false), POLL_INTERVAL);
    return () => clearInterval(id);
  }, [view, fetchDashboardData]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  function handleViewBottleneck(dept) {
    // dept.bottleneck is the raw API bottleneck object
    setSelectedBottleneck(dept.bottleneck);
    setSelectedDeptName(dept.name);
    setView(VIEWS.BOTTLENECK);
  }

  function handleBackToDashboard() {
    setView(VIEWS.STAFF);
    setSelectedBottleneck(null);
    setSelectedDeptName('');
  }

  function navigate(v) {
    setView(v);
    setMobileMenuOpen(false);
  }

  // ── Derived ───────────────────────────────────────────────────────────────
  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
      p.token.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const isStaffGroup = view === VIEWS.STAFF || view === VIEWS.BOTTLENECK;
  const activeBottleneckCount = bottlenecks.length;

  // ── Page title ────────────────────────────────────────────────────────────
  const pageTitle =
    view === VIEWS.BOTTLENECK
      ? `${selectedDeptName} — Bottleneck Details`
      : PAGE_TITLE[view] || '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Top Nav ───────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-base leading-none">SmartQueue</p>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5">Patient Flow Intelligence</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 rounded-xl p-1">
            <NavButton
              icon={LayoutDashboard}
              label="Staff Dashboard"
              active={isStaffGroup}
              onClick={() => navigate(VIEWS.STAFF)}
            />
            <NavButton
              icon={User}
              label="Patient Journey"
              active={view === VIEWS.PATIENT}
              onClick={() => navigate(VIEWS.PATIENT)}
            />
            <NavButton
              icon={UserPlus}
              label="Register Patient"
              active={view === VIEWS.REGISTER_PATIENT}
              onClick={() => navigate(VIEWS.REGISTER_PATIENT)}
            />
            <NavButton
              icon={Stethoscope}
              label="Register Doctor"
              active={view === VIEWS.REGISTER_DOCTOR}
              onClick={() => navigate(VIEWS.REGISTER_DOCTOR)}
            />
            <NavButton
              icon={Ticket}
              label="Get Token"
              active={view === VIEWS.GET_TOKEN}
              onClick={() => navigate(VIEWS.GET_TOKEN)}
            />
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Bottleneck notification badge */}
            <div className="relative">
              <Bell className="w-5 h-5 text-slate-500 cursor-pointer hover:text-slate-700 transition-colors" />
              {activeBottleneckCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {activeBottleneckCount}
                </span>
              )}
            </div>
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-xs font-bold ml-1">
              DR
            </div>
            {/* Mobile hamburger */}
            <button
              className="md:hidden ml-1 p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
            {[
              { view: VIEWS.STAFF,            icon: LayoutDashboard, label: 'Staff Dashboard' },
              { view: VIEWS.PATIENT,          icon: User,            label: 'Patient Journey' },
              { view: VIEWS.REGISTER_PATIENT, icon: UserPlus,        label: 'Register Patient' },
              { view: VIEWS.REGISTER_DOCTOR,  icon: Stethoscope,     label: 'Register Doctor' },
              { view: VIEWS.GET_TOKEN,        icon: Ticket,          label: 'Get Token' },
            ].map(({ view: v, icon: Icon, label }) => (
              <button
                key={v}
                onClick={() => navigate(v)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  (v === VIEWS.STAFF && isStaffGroup) || view === v
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ── Page title bar ────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-lg font-bold text-slate-800">{pageTitle}</h1>
            <p className="text-slate-400 text-xs mt-0.5">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
              })}
              &nbsp;·&nbsp;City General Hospital
            </p>
          </div>

          {/* Patient selector (only on patient view) */}
          {view === VIEWS.PATIENT && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search token or name…"
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white w-52"
                />
              </div>
              <div className="relative">
                <select
                  value={selectedPatient.id}
                  onChange={(e) => {
                    const p = patients.find((p) => p.id === e.target.value);
                    if (p) setSelectedPatient(p);
                  }}
                  className="appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {filteredPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.token} — {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">

        {view === VIEWS.STAFF && (
          <StaffDashboard
            bottlenecks={bottlenecks}
            flowData={flowData}
            loading={loading}
            error={apiError}
            onViewBottleneck={handleViewBottleneck}
            onRetry={() => fetchDashboardData(true)}
          />
        )}

        {view === VIEWS.PATIENT && (
          <div className="max-w-2xl mx-auto">
            <PatientJourneyView patient={selectedPatient} />
          </div>
        )}

        {view === VIEWS.BOTTLENECK && (
          <div className="max-w-2xl mx-auto">
            <BottleneckDetail
              dept={{ name: selectedDeptName }}
              bottleneck={selectedBottleneck}
              onBack={handleBackToDashboard}
              onBottleneckResolved={() => fetchDashboardData(false)}
            />
          </div>
        )}

        {view === VIEWS.REGISTER_PATIENT && (
          <div className="max-w-lg mx-auto">
            <PatientRegistrationForm />
          </div>
        )}

        {view === VIEWS.REGISTER_DOCTOR && (
          <div className="max-w-lg mx-auto">
            <DoctorRegistrationForm />
          </div>
        )}

        {view === VIEWS.GET_TOKEN && (
          <div className="max-w-sm mx-auto">
            <GetTokenForm />
          </div>
        )}

      </main>

      {/* ── Mobile bottom nav (5 items) ───────────────────────────────────── */}
      <nav className="md:hidden bg-white border-t border-slate-100 fixed bottom-0 left-0 right-0 flex z-50">
        {[
          { view: VIEWS.STAFF,            icon: LayoutDashboard, label: 'Dashboard' },
          { view: VIEWS.PATIENT,          icon: User,            label: 'Journey'   },
          { view: VIEWS.REGISTER_PATIENT, icon: UserPlus,        label: 'Patient'   },
          { view: VIEWS.GET_TOKEN,        icon: Ticket,          label: 'Token'     },
          { view: VIEWS.REGISTER_DOCTOR,  icon: Stethoscope,     label: 'Doctor'    },
        ].map(({ view: v, icon: Icon, label }) => {
          const isActive = (v === VIEWS.STAFF && isStaffGroup) || view === v;
          return (
            <button
              key={v}
              onClick={() => navigate(v)}
              className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Spacer for mobile bottom nav */}
      <div className="md:hidden h-16" />
    </div>
  );
}

import React from 'react';
import {
  Activity, Pill, FlaskConical, StickyNote, AlertTriangle, User,
  Stethoscope, ClipboardList, PackageCheck, HeartPulse, FileText,
  Plus, CheckCircle2, Syringe, ShieldCheck, TestTube2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Header from './Header';
import Sidebar from './Sidebar';
import VitalsView from './VitalsView';
import LabsView from './LabsView';
import MedicationsView from './MedicationsView';
import NotesView from './NotesView';
import AlertsView from './AlertsView';
import VitalSignsEntry from './VitalSignsEntry';
import PatientsView from './PatientsView';
import AuditLogView from './AuditLogView';
import SettingsView from './SettingsView';
import AdminPortal from './AdminPortal';
import ClinicalOverview from './ClinicalOverview';
import PharmacistDashboard from './PharmacistDashboard';
import PatientTimeline from './PatientTimeline';
import type { DashboardTab } from '@/types';
import { getRoleTheme } from '@/utils/roleTheme';

// ── Role-themed animated background ──────────────────────────────────────────
function CinematicBg({ roleCode }: { roleCode?: string }) {
  const theme = getRoleTheme(roleCode);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className={`absolute top-0 right-0 w-[500px] h-[500px] ${theme.blob1} rounded-full blur-3xl animate-pulse`} />
      <div className={`absolute bottom-0 left-0 w-[500px] h-[500px] ${theme.blob2} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-3xl opacity-30"
        style={{ background: `radial-gradient(circle, ${theme.hex}18 0%, transparent 70%)` }} />
      <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Critical: 'bg-red-500/20 text-red-300 border border-red-500/30',
    'At Risk': 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
    Recovering: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    Stable: 'bg-green-500/20 text-green-300 border border-green-500/30',
  };
  return <span className={`px-3 py-0.5 rounded-full text-xs font-semibold ${styles[status] ?? styles.Stable}`}>{status}</span>;
}

// ── Role-specific quick action buttons shown above tabs ───────────────────────
function RoleActionBar({ roleCode, patient, dispatch, theme }: {
  roleCode: string;
  patient: any;
  dispatch: any;
  theme: any;
}) {
  if (!patient) return null;

  // PHYSICIAN — unique clinical privileges
  if (roleCode === '02') {
    return (
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all"
        >
          <Pill className="w-3.5 h-3.5" />
          Write Prescription
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'labs' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-purple-500/20 transition-all"
        >
          <TestTube2 className="w-3.5 h-3.5" />
          Order Lab Test
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'notes' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-700 hover:from-teal-500 hover:to-cyan-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-teal-500/20 transition-all"
        >
          <FileText className="w-3.5 h-3.5" />
          Write Progress Note
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'vitals' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg text-xs font-semibold transition-all"
        >
          <HeartPulse className="w-3.5 h-3.5" />
          Review Vitals
        </button>
        <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/10 border border-sky-500/30 rounded-lg">
          <Stethoscope className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-xs text-sky-300 font-semibold">Physician Privileges</span>
        </div>
      </div>
    );
  }

  // NURSE — bedside care actions
  if (roleCode === '03') {
    return (
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-500 hover:to-green-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-green-500/20 transition-all"
        >
          <Activity className="w-3.5 h-3.5" />
          Record Vitals
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-teal-600 to-cyan-700 hover:from-teal-500 hover:to-cyan-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-teal-500/20 transition-all"
        >
          <Syringe className="w-3.5 h-3.5" />
          Administer Medication
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'notes' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-lime-600 to-green-700 hover:from-lime-500 hover:to-green-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-lime-500/20 transition-all"
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Nursing Assessment
        </button>
        <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
          <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-xs text-emerald-300 font-semibold">Nurse Privileges</span>
        </div>
      </div>
    );
  }

  // PHARMACIST — medication management actions
  if (roleCode === '04') {
    return (
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-500 hover:to-orange-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-amber-500/20 transition-all"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Verify &amp; Dispense
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' })}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-700 hover:from-orange-500 hover:to-red-600 text-white rounded-lg text-xs font-semibold shadow-lg shadow-orange-500/20 transition-all"
        >
          <PackageCheck className="w-3.5 h-3.5" />
          Pending Orders
        </button>
        <div className="ml-auto flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs text-amber-300 font-semibold">Pharmacist Privileges</span>
        </div>
      </div>
    );
  }

  // PATIENT — read-only, no action buttons
  if (roleCode === '00') {
    return (
      <div className="flex items-center gap-2 px-4 py-2.5 bg-purple-500/10 border border-purple-500/20 rounded-lg">
        <User className="w-4 h-4 text-purple-400" />
        <span className="text-xs text-purple-300 font-semibold">My Health Record — Read Only</span>
        <span className="ml-auto text-xs text-purple-400/60">Contact your care team for updates</span>
      </div>
    );
  }

  return null;
}

export default function DashboardLayout() {
  const { state, dispatch } = useApp();
  const patient = state.patients.find((p) => p.id === state.selectedPatientId);
  const theme = getRoleTheme(state.currentUser?.roleCode);

  const roleCode = state.currentUser?.roleCode ?? '';
  const isPatient = roleCode === '00';
  const isPhysician = roleCode === '02';
  const isNurse = roleCode === '03';
  const isPharmacist = roleCode === '04';

  // ── Role-specific tab definitions ─────────────────────────────────────────
  const getTabs = (): { key: DashboardTab; label: string; icon: React.ReactNode }[] => {
    // PHYSICIAN: Full clinical view
    if (isPhysician) return [
      { key: 'vitals', label: 'Vitals', icon: <Activity className="w-4 h-4" /> },
      { key: 'labs', label: 'Labs & Orders', icon: <FlaskConical className="w-4 h-4" /> },
      { key: 'medications', label: 'Prescriptions', icon: <Pill className="w-4 h-4" /> },
      { key: 'notes', label: 'Progress Notes', icon: <StickyNote className="w-4 h-4" /> },
      { key: 'alerts', label: 'Clinical Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
    ];
    // NURSE: Bedside care — Labs read-only, no lab ordering
    if (isNurse) return [
      { key: 'vitals', label: 'Vital Signs', icon: <Activity className="w-4 h-4" /> },
      { key: 'labs', label: 'Lab Results', icon: <FlaskConical className="w-4 h-4" /> },
      { key: 'medications', label: 'Medications', icon: <Syringe className="w-4 h-4" /> },
      { key: 'notes', label: 'Nursing Notes', icon: <ClipboardList className="w-4 h-4" /> },
      { key: 'alerts', label: 'Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
    ];
    // PHARMACIST: Medication-focused — NO notes, NO labs, NO alerts
    if (isPharmacist) return [
      { key: 'medications', label: 'Rx Orders', icon: <PackageCheck className="w-4 h-4" /> },
      { key: 'vitals', label: 'Patient Info', icon: <Activity className="w-4 h-4" /> },
    ];
    // PATIENT: Read-only — vitals ONLY. No medications, no notes, no alerts.
    if (isPatient) return [
      { key: 'vitals', label: 'My Vitals', icon: <HeartPulse className="w-4 h-4" /> },
    ];
    // ADMIN/default: All tabs
    return [
      { key: 'vitals', label: 'Vitals', icon: <Activity className="w-4 h-4" /> },
      { key: 'labs', label: 'Labs', icon: <FlaskConical className="w-4 h-4" /> },
      { key: 'medications', label: 'Medications', icon: <Pill className="w-4 h-4" /> },
      { key: 'notes', label: 'Notes', icon: <StickyNote className="w-4 h-4" /> },
      { key: 'alerts', label: 'Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
    ];
  };

  const tabs = getTabs();

  const renderContent = () => {
    switch (state.currentView) {
      case 'patients': return <PatientsView />;
      case 'audit': return <AuditLogView />;
      case 'settings': return <SettingsView />;
      case 'users': return <AdminPortal />;

      case 'timeline':
        return <PatientTimeline />;

      case 'dashboard':
      default:
        // Pharmacist gets special dashboard
        if (roleCode === '04') {
          return <PharmacistDashboard />;
        }
        
        // ── No patient selected ─────────────────────────────────────────────
        if (!patient) {
          if (isPatient) {
            return (
              <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl shadow-2xl p-12 text-center max-w-md`}>
                  <div className="relative inline-block mb-6">
                    <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-full blur-xl opacity-40 animate-pulse`} />
                    <div className={`relative p-5 bg-gradient-to-br ${theme.gradient} rounded-full flex items-center justify-center`}>
                      <User className="w-10 h-10 text-white" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Welcome, {state.currentUser?.name}!</h3>
                  <p className={`${theme.text} text-sm leading-relaxed mb-3`}>
                    Your health record is being set up by the clinical team.
                  </p>
                  <p className="text-gray-500 text-xs">
                    Once your physician is assigned, your vitals, medications, and notes will appear here.
                  </p>
                </div>
              </div>
            );
          }
          // Physician, Nurse, Pharmacist → show role overview dashboard
          if (isPhysician || isNurse || isPharmacist) {
            return <ClinicalOverview />;
          }
          // Admin → simple prompt
          return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl shadow-2xl p-12 text-center max-w-md`}>
                <div className="relative inline-block mb-6">
                  <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-full blur-xl opacity-40 animate-pulse`} />
                  <div className={`relative p-5 bg-gradient-to-br ${theme.gradient} border ${theme.border} rounded-full opacity-30`}>
                    <User className={`w-10 h-10 ${theme.text}`} />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Patient Selected</h3>
                <p className={`${theme.text} text-sm leading-relaxed`}>
                  Select a patient from the sidebar to view their clinical data.
                </p>
              </div>
            </div>
          );
        }

        // ── Patient header + role-specific dashboard ────────────────────────
        return (
          <div className="space-y-4">
            {/* Patient Header Card */}
            <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl shadow-2xl p-5 relative overflow-hidden ${theme.glow}`}>
              <div className={`absolute top-0 right-0 w-48 h-48 ${theme.bgFaint} rounded-full blur-2xl pointer-events-none`} />
              <div className="relative flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative flex-shrink-0">
                    <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-full blur opacity-60 animate-pulse`} />
                    <div className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                      {patient.name.charAt(0)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-bold text-white">{patient.name}</h2>
                      <span className={`text-xs ${theme.text} font-mono ${theme.bgFaint} px-2 py-0.5 rounded-full border ${theme.border}`}>
                        {patient.id}
                      </span>
                      <StatusBadge status={patient.status} />
                    </div>
                    <p className="text-sm text-white/80 mt-1">
                      <span className={theme.text}>{patient.bed}</span>
                      {' · '}
                      {patient.diagnosis}
                      {' · '}
                      <span className={theme.text}>Admitted {patient.admitDate}</span>
                    </p>
                    {patient.allergies.length > 0 && (
                      <p className="text-xs text-red-300 mt-1 font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
                        Allergy Alert: {patient.allergies.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <p className={`text-xs ${theme.textMuted}`}>
                    <span className={theme.text}>Age:</span> {patient.age}y · {patient.gender}
                  </p>
                  <p className={`text-xs ${theme.textMuted}`}>
                    <span className={theme.text}>Physician:</span> {patient.assignedPhysicianName}
                  </p>
                  {patient.assignedNurse && (
                    <p className={`text-xs ${theme.textMuted}`}>
                      <span className={theme.text}>Nurse:</span> {patient.assignedNurse}
                    </p>
                  )}
                  <p className={`text-xs ${theme.textMuted}`}>
                    <span className={theme.text}>Ward:</span> {patient.ward}
                  </p>
                </div>
              </div>
            </div>

            {/* Role-specific quick actions */}
            <RoleActionBar roleCode={roleCode} patient={patient} dispatch={dispatch} theme={theme} />

            {/* Role-specific Tabs */}
            <div className={`flex gap-1.5 bg-white/5 backdrop-blur-xl border ${theme.border} rounded-xl p-1.5`}>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => dispatch({ type: 'SET_DASHBOARD_TAB', tab: tab.key })}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all flex-1 justify-center ${state.dashboardTab === tab.key
                      ? `bg-gradient-to-r ${theme.gradient} text-white shadow-lg ${theme.glow}`
                      : `${theme.text} hover:bg-white/10 hover:text-white`
                    }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content — strictly role-gated */}

            {/* VITALS — all roles */}
            {state.dashboardTab === 'vitals' && <VitalsView patient={patient} />}

            {/* LABS — physician (full) and nurse (read-only, no ordering) */}
            {state.dashboardTab === 'labs' && isPhysician && <LabsView patient={patient} />}
            {state.dashboardTab === 'labs' && isNurse && <LabsView patient={patient} />}

            {/* MEDICATIONS — physician, nurse, pharmacist only. NOT for patients. */}
            {state.dashboardTab === 'medications' && !isPatient && <MedicationsView patient={patient} />}

            {/* NOTES — physician and nurse can write; patient cannot see this tab at all */}
            {state.dashboardTab === 'notes' && (isPhysician || isNurse) && <NotesView patient={patient} />}

            {/* ALERTS — physician, nurse, admin only. Pharmacist and patient never see alerts. */}
            {state.dashboardTab === 'alerts' && (isPhysician || isNurse || roleCode === '01') && <AlertsView />}
          </div>
        );
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 flex flex-col overflow-hidden relative">
      {state.currentView !== 'users' && <CinematicBg roleCode={state.currentUser?.roleCode} />}
      <Header />
      <div className="flex flex-1 overflow-hidden relative z-10">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderContent()}
        </main>
      </div>

      {/* HIPAA watermark */}
      <div className="fixed bottom-4 right-4 z-30 pointer-events-none opacity-[0.05] rotate-[-12deg] select-none">
        <div className="text-xs font-mono text-white">
          <p className="font-bold text-sm">{state.currentUser?.name}</p>
          <p>{state.currentUser?.role}</p>
          <p>{new Date().toLocaleString()}</p>
          <p>SYNTHERA CONFIDENTIAL</p>
        </div>
      </div>

      {state.showVitalEntry && <VitalSignsEntry />}
    </div>
  );
}

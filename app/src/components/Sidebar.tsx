import React from 'react';
import {
  LayoutDashboard,
  Users,
  Clock,
  Shield,
  AlertTriangle,
  ChevronDown,
  Settings,
  FileText,
  Activity,
  Building2,
  HeartPulse,
  Pill,
  StickyNote,
  Stethoscope,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { units } from '@/data/mockData';
import type { AppView } from '@/types';
import { getRoleTheme } from '@/utils/roleTheme';

export default function Sidebar() {
  const { state, dispatch, canAccessView, getActiveAlerts, getAccessiblePatients, canViewAlerts } = useApp();
  const activeAlerts = getActiveAlerts();
  const unacknowledgedCount = activeAlerts.filter((a) => !a.acknowledged).length;
  const theme = getRoleTheme(state.currentUser?.roleCode);
  const isPatient = state.currentUser?.roleCode === '00';
  const isAdmin   = state.currentUser?.roleCode === '01';

  // 1. Role-based accessible patients
  const accessiblePatients = getAccessiblePatients();

  // 2. Unit filter — if "All Units" selected, show all accessible patients
  const selectedUnit = state.selectedUnit;
  const filteredPatients = selectedUnit === 'All Units'
    ? accessiblePatients
    : accessiblePatients.filter(p => {
        // Extract abbreviation from selected unit (e.g., "Emergency Room (ER)" -> "ER")
        const selectedAbbr = selectedUnit.includes('(') 
          ? selectedUnit.match(/\(([^)]+)\)/)?.[1] 
          : selectedUnit;
        
        // Extract abbreviation from patient unit
        const patientUnitAbbr = p.unit?.includes('(') 
          ? p.unit.match(/\(([^)]+)\)/)?.[1] 
          : p.unit;
        
        const patientWardAbbr = p.ward?.includes('(') 
          ? p.ward.match(/\(([^)]+)\)/)?.[1] 
          : p.ward;
        
        // Match by full name or abbreviation
        return p.unit === selectedUnit || 
               p.ward === selectedUnit ||
               patientUnitAbbr === selectedAbbr ||
               patientWardAbbr === selectedAbbr ||
               p.unit === selectedAbbr ||
               p.ward === selectedAbbr;
      });

  const navItems: { view: AppView; label: string; icon: React.ReactNode; badge?: number }[] = [
    // Non-admin, non-patient: Dashboard, Patients, Timeline
    ...(!isAdmin && !isPatient ? [{ view: 'dashboard' as AppView, label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> }] : []),
    ...(!isAdmin && !isPatient ? [{ view: 'patients'  as AppView, label: 'Patients',  icon: <Users         className="w-4 h-4" /> }] : []),
    ...(!isAdmin && !isPatient ? [{ view: 'timeline'  as AppView, label: 'Timeline',  icon: <Clock         className="w-4 h-4" /> }] : []),
    // Admin only
    ...(canAccessView('users')  ? [{ view: 'users'  as AppView, label: 'Users',     icon: <Shield    className="w-4 h-4" /> }] : []),
    ...(canAccessView('audit')  ? [{ view: 'audit'  as AppView, label: 'Audit Log', icon: <FileText  className="w-4 h-4" /> }] : []),
  ];

  // Patient's own linked record
  const myPatientRecord = isPatient
    ? accessiblePatients[0] ?? null
    : null;

  // Patient tab shortcuts
  const patientTabLinks = [
    { tab: 'vitals'      as const, label: 'My Vitals',      icon: <HeartPulse className="w-4 h-4" /> },
    { tab: 'medications' as const, label: 'My Medications',  icon: <Pill       className="w-4 h-4" /> },
    { tab: 'notes'       as const, label: 'My Notes',        icon: <StickyNote className="w-4 h-4" /> },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Critical':   return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'At Risk':    return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'Recovering': return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      default:           return 'bg-green-500/20 text-green-300 border-green-500/40';
    }
  };

  const getPatientAlerts = (patientId: string) =>
    activeAlerts.filter((a) => a.patientId === patientId && !a.acknowledged);

  return (
    <aside
      className={`${
        state.sidebarOpen ? 'w-72' : 'w-0'
      } bg-gradient-to-b from-gray-900 via-slate-900 to-gray-900 border-r ${theme.border} flex flex-col transition-all duration-300 overflow-hidden flex-shrink-0 relative`}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 right-0 w-48 h-48 ${theme.blob1} rounded-full blur-3xl animate-pulse`} />
        <div className={`absolute bottom-0 left-0 w-48 h-48 ${theme.blob2} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto">

        {/* ── Unit Selector — hidden for Admin & Patient ─────────────────── */}
        {!isAdmin && !isPatient && (
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Building2 className={`w-3 h-3 ${theme.text}`} />
              <label className={`text-[10px] font-semibold ${theme.text} uppercase tracking-wider`}>
                Clinical Unit
              </label>
            </div>
            <div className="relative">
              <select
                value={state.selectedUnit}
                onChange={(e) => dispatch({ type: 'SET_UNIT', unit: e.target.value })}
                className={`w-full px-3 py-2 bg-white/10 border ${theme.border} rounded-lg text-sm text-white focus:outline-none focus:ring-2 appearance-none cursor-pointer backdrop-blur-xl`}
              >
                {units.map((unit) => (
                  <option key={unit} value={unit} className="bg-gray-900 text-white">
                    {unit}
                  </option>
                ))}
              </select>
              <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${theme.text} pointer-events-none`} />
            </div>
            {/* Patient count badge */}
            <div className="mt-1.5 flex items-center justify-between px-1">
              <span className="text-[10px] text-gray-500">
                {selectedUnit === 'All Units'
                  ? `All ${accessiblePatients.length} accessible patient${accessiblePatients.length !== 1 ? 's' : ''}`
                  : `${filteredPatients.length} patient${filteredPatients.length !== 1 ? 's' : ''} in this unit`}
              </span>
              {selectedUnit !== 'All Units' && (
                <button
                  onClick={() => dispatch({ type: 'SET_UNIT', unit: 'All Units' })}
                  className={`text-[10px] ${theme.text} hover:text-white underline`}
                >
                  Show all
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── PATIENT sidebar — personal health navigation ──────────────── */}
        {isPatient && (
          <div className="px-3 pt-4 pb-3 space-y-2">
            {/* My Health header */}
            <div className="flex items-center gap-2 px-2 mb-3">
              <div className={`p-1.5 rounded-lg bg-gradient-to-br ${theme.gradient}`}>
                <User className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">{state.currentUser?.name}</p>
                <p className={`text-[10px] ${theme.text}`}>Patient Portal</p>
              </div>
            </div>

            {/* Patient health record card */}
            {myPatientRecord ? (
              <div className={`rounded-xl border ${theme.border} bg-white/5 backdrop-blur-xl p-3 mb-3`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-semibold ${theme.text} uppercase tracking-wider`}>My Record</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusStyle(myPatientRecord.status)}`}>
                    {myPatientRecord.status}
                  </span>
                </div>
                <p className="text-[11px] text-white font-medium truncate">{myPatientRecord.diagnosis}</p>
                <p className={`text-[10px] ${theme.textMuted} mt-0.5`}>ID: {myPatientRecord.id}</p>
                <div className={`mt-2 pt-2 border-t ${theme.border} space-y-1`}>
                  <div className="flex items-center gap-1.5">
                    <Stethoscope className={`w-3 h-3 ${theme.text} flex-shrink-0`} />
                    <p className={`text-[10px] ${theme.textMuted} truncate`}>
                      {myPatientRecord.assignedPhysicianName || 'Physician not assigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Building2 className={`w-3 h-3 ${theme.text} flex-shrink-0`} />
                    <p className={`text-[10px] ${theme.textMuted} truncate`}>
                      {myPatientRecord.ward || myPatientRecord.unit || 'Ward not assigned'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`rounded-xl border ${theme.border} bg-white/5 p-3 mb-3 text-center`}>
                <Activity className={`w-6 h-6 ${theme.text} mx-auto mb-1.5 opacity-50`} />
                <p className="text-xs text-gray-400">Your health record is being prepared</p>
                <p className="text-[10px] text-gray-500 mt-1">Contact your care team</p>
              </div>
            )}

            {/* My Health tab quick-links */}
            <p className={`text-[10px] font-semibold ${theme.text} uppercase tracking-wider px-1 mb-1`}>My Health</p>
            {patientTabLinks.map(link => (
              <button
                key={link.tab}
                onClick={() => {
                  dispatch({ type: 'SET_VIEW',          view: 'dashboard' });
                  dispatch({ type: 'SET_DASHBOARD_TAB', tab: link.tab });
                  if (myPatientRecord) {
                    dispatch({ type: 'SELECT_PATIENT', patientId: myPatientRecord.id });
                  }
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  state.currentView === 'dashboard' && state.dashboardTab === link.tab
                    ? `bg-gradient-to-r ${theme.gradient} text-white shadow-lg ${theme.glow}`
                    : `${theme.text} hover:bg-white/10 hover:text-white`
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* ── Navigation — clinical staff & admin ──────────────────────────── */}
        <nav className="px-3 pb-3 pt-2">
          {isAdmin && (
            <p className={`text-[10px] font-semibold ${theme.text} uppercase tracking-widest px-3 mb-3`}>
              Administration
            </p>
          )}
          {navItems.map(
            (item) =>
              canAccessView(item.view) && (
                <button
                  key={item.view}
                  onClick={() => dispatch({ type: 'SET_VIEW', view: item.view })}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-1.5 ${
                    state.currentView === item.view
                      ? `bg-gradient-to-r ${theme.navActive} text-white shadow-lg ${theme.glow}`
                      : `${theme.text} hover:bg-white/10 hover:text-white`
                  }`}
                >
                  {item.icon}
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center shadow-lg shadow-red-500/50">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
          )}
        </nav>

        {/* ── Alerts shortcut — clinical staff only (not admin) ──────────────────────── */}
        {canViewAlerts() && !isAdmin && (
          <div className="px-3 pb-2">
            <button
              onClick={() => {
                dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'alerts' });
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-1 ${
                state.dashboardTab === 'alerts' && state.currentView === 'dashboard'
                  ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-red-500/30'
                  : `${theme.text} hover:bg-white/10 hover:text-white`
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="flex-1 text-left">Alerts</span>
              {unacknowledgedCount > 0 && (
                <span className="px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center animate-pulse shadow-lg shadow-red-500/50">
                  {unacknowledgedCount}
                </span>
              )}
            </button>
          </div>
        )}

        {!isAdmin && !isPatient && <div className="mx-4 my-1 border-t border-white/10" />}

        {/* ── Patient List — clinical staff only ─────────────────────────── */}
        {!isAdmin && !isPatient && (
          <div className="pb-3">
            {/* Section header */}
            <div className="px-4 py-2 flex items-center justify-between">
              <h3 className="text-[10px] font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3 h-3" />
                Patients
                <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${theme.bgFaint} ${theme.text} border ${theme.border}`}>
                  {filteredPatients.length}
                </span>
              </h3>
            </div>

            {/* Patient cards */}
            <div className="px-3 space-y-1">
              {filteredPatients.length === 0 ? (
                <div className="px-3 py-6 text-center">
                  <Building2 className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-xs text-gray-500 font-medium">No patients in</p>
                  <p className={`text-xs ${theme.text} font-semibold mt-0.5`}>{selectedUnit}</p>
                  <button
                    onClick={() => dispatch({ type: 'SET_UNIT', unit: 'All Units' })}
                    className={`mt-3 text-[11px] ${theme.text} hover:text-white underline`}
                  >
                    Show all units
                  </button>
                </div>
              ) : state.currentUser?.roleCode === '04' ? (
                // Pharmacist view: Show Physicians, Nurses, and Patients with pending orders
                (() => {
                  // Get all users (physicians and nurses)
                  const { getAllUsers } = useApp();
                  const allUsers = getAllUsers();
                  
                  // Get physicians and nurses who have prescribed medications
                  const physiciansWithOrders = new Map<string, { name: string; count: number; patients: typeof filteredPatients }>();
                  const nursesWithOrders = new Map<string, { name: string; count: number; patients: typeof filteredPatients }>();
                  
                  filteredPatients.forEach(patient => {
                    // Count medications with 'ordered' status (pending pharmacy verification)
                    const pendingMeds = patient.medications.filter(m => m.status === 'ordered');
                    
                    if (pendingMeds.length > 0) {
                      pendingMeds.forEach(med => {
                        const orderedBy = med.orderedBy || med.prescribedBy || 'Unknown';
                        const user = allUsers.find(u => u.name === orderedBy);
                        
                        if (user?.roleCode === '02') {
                          // Physician
                          if (!physiciansWithOrders.has(orderedBy)) {
                            physiciansWithOrders.set(orderedBy, { name: orderedBy, count: 0, patients: [] });
                          }
                          const entry = physiciansWithOrders.get(orderedBy)!;
                          entry.count++;
                          if (!entry.patients.find(p => p.id === patient.id)) {
                            entry.patients.push(patient);
                          }
                        } else if (user?.roleCode === '03') {
                          // Nurse
                          if (!nursesWithOrders.has(orderedBy)) {
                            nursesWithOrders.set(orderedBy, { name: orderedBy, count: 0, patients: [] });
                          }
                          const entry = nursesWithOrders.get(orderedBy)!;
                          entry.count++;
                          if (!entry.patients.find(p => p.id === patient.id)) {
                            entry.patients.push(patient);
                          }
                        }
                      });
                    }
                  });

                  return (
                    <div className="space-y-3">
                      {/* Physicians Section */}
                      {physiciansWithOrders.size > 0 && (
                        <div>
                          <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
                            <Stethoscope className="w-3.5 h-3.5 text-purple-400" />
                            <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider">
                              Physicians ({physiciansWithOrders.size})
                            </span>
                          </div>
                          {Array.from(physiciansWithOrders.entries()).map(([physicianName, data]) => (
                            <div key={physicianName} className="mb-3">
                              <div className={`flex items-center gap-2 px-2 py-1.5 mb-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30`}>
                                <User className="w-3 h-3 text-purple-400" />
                                <span className="text-[10px] font-semibold text-white truncate flex-1">
                                  Dr. {physicianName}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                  {data.count} orders
                                </span>
                              </div>
                              <div className="space-y-1 pl-2">
                                {data.patients.map((patient) => {
                                  const isSelected = state.selectedPatientId === patient.id;
                                  const patientAlertCount = getPatientAlerts(patient.id).length;
                                  const pendingMedCount = patient.medications.filter(m => m.status === 'ordered').length;

                                  return (
                                    <button
                                      key={patient.id}
                                      onClick={() => {
                                        dispatch({ type: 'SELECT_PATIENT', patientId: patient.id });
                                        dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                                        dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' });
                                      }}
                                      className={`w-full text-left p-2.5 rounded-xl transition-all border ${
                                        isSelected
                                          ? `bg-white/10 ${theme.border} shadow-lg backdrop-blur-xl border-l-2`
                                          : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10`
                                      }`}
                                      style={isSelected ? { borderLeftColor: theme.hex } : {}}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-white truncate">
                                          {patient.name}
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                                          {pendingMedCount}
                                        </span>
                                      </div>
                                      <p className={`text-[10px] ${theme.textMuted} truncate mt-0.5`}>
                                        {patient.diagnosis}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Nurses Section */}
                      {nursesWithOrders.size > 0 && (
                        <div>
                          <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
                            <HeartPulse className="w-3.5 h-3.5 text-green-400" />
                            <span className="text-[10px] font-bold text-green-300 uppercase tracking-wider">
                              Nurses ({nursesWithOrders.size})
                            </span>
                          </div>
                          {Array.from(nursesWithOrders.entries()).map(([nurseName, data]) => (
                            <div key={nurseName} className="mb-3">
                              <div className={`flex items-center gap-2 px-2 py-1.5 mb-1.5 rounded-lg bg-green-500/10 border border-green-500/30`}>
                                <User className="w-3 h-3 text-green-400" />
                                <span className="text-[10px] font-semibold text-white truncate flex-1">
                                  {nurseName}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-green-500/20 text-green-300 border border-green-500/30">
                                  {data.count} orders
                                </span>
                              </div>
                              <div className="space-y-1 pl-2">
                                {data.patients.map((patient) => {
                                  const isSelected = state.selectedPatientId === patient.id;
                                  const pendingMedCount = patient.medications.filter(m => m.status === 'ordered').length;

                                  return (
                                    <button
                                      key={patient.id}
                                      onClick={() => {
                                        dispatch({ type: 'SELECT_PATIENT', patientId: patient.id });
                                        dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                                        dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' });
                                      }}
                                      className={`w-full text-left p-2.5 rounded-xl transition-all border ${
                                        isSelected
                                          ? `bg-white/10 ${theme.border} shadow-lg backdrop-blur-xl border-l-2`
                                          : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10`
                                      }`}
                                      style={isSelected ? { borderLeftColor: theme.hex } : {}}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold text-white truncate">
                                          {patient.name}
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                                          {pendingMedCount}
                                        </span>
                                      </div>
                                      <p className={`text-[10px] ${theme.textMuted} truncate mt-0.5`}>
                                        {patient.diagnosis}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* All Patients Section */}
                      <div>
                        <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
                          <Activity className="w-3.5 h-3.5 text-sky-400" />
                          <span className="text-[10px] font-bold text-sky-300 uppercase tracking-wider">
                            All Patients ({filteredPatients.length})
                          </span>
                        </div>
                        <div className="space-y-1">
                          {filteredPatients.map((patient) => {
                            const isSelected = state.selectedPatientId === patient.id;
                            const pendingMedCount = patient.medications.filter(m => m.status === 'ordered').length;

                            return (
                              <button
                                key={patient.id}
                                onClick={() => {
                                  dispatch({ type: 'SELECT_PATIENT', patientId: patient.id });
                                  dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                                  dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' });
                                }}
                                className={`w-full text-left p-2.5 rounded-xl transition-all border ${
                                  isSelected
                                    ? `bg-white/10 ${theme.border} shadow-lg backdrop-blur-xl border-l-2`
                                    : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10`
                                }`}
                                style={isSelected ? { borderLeftColor: theme.hex } : {}}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-white truncate">
                                    {patient.name}
                                  </span>
                                  {pendingMedCount > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                                      {pendingMedCount}
                                    </span>
                                  )}
                                </div>
                                <p className={`text-[10px] ${theme.textMuted} truncate mt-0.5`}>
                                  {patient.diagnosis}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                // Non-pharmacist view: Regular patient list
                filteredPatients.map((patient) => {
                  const isSelected = state.selectedPatientId === patient.id;
                  const patientAlertCount = getPatientAlerts(patient.id).length;

                  return (
                    <button
                      key={patient.id}
                      onClick={() => {
                        dispatch({ type: 'SELECT_PATIENT', patientId: patient.id });
                        dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                      }}
                      className={`w-full text-left p-3 rounded-xl transition-all border ${
                        isSelected
                          ? `bg-white/10 ${theme.border} shadow-lg backdrop-blur-xl border-l-2`
                          : `bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10`
                      }`}
                      style={isSelected ? { borderLeftColor: theme.hex } : {}}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-white truncate">
                              {patient.name}
                            </span>
                            {patientAlertCount > 0 && (
                              <span className="flex-shrink-0 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-red-500/50 animate-pulse">
                                {patientAlertCount}
                              </span>
                            )}
                          </div>
                          <p className={`text-[11px] ${theme.text} mt-0.5`}>
                            {patient.bed} · {patient.age}y · {patient.gender.charAt(0)}
                          </p>
                          <p className={`text-[10px] ${theme.textMuted} truncate mt-0.5`}>
                            {patient.diagnosis}
                          </p>
                          {/* Unit badge with color coding */}
                          {(() => {
                            const u = patient.unit || patient.ward;
                            const unitStyles: Record<string, string> = {
                              'ICU':  'bg-red-500/20 text-red-300 border-red-500/30',
                              'ER':   'bg-orange-500/20 text-orange-300 border-orange-500/30',
                              'NICU': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
                              'PICU': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
                              'Emergency Room (ER)': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
                              'Intensive Care Unit (ICU)': 'bg-red-500/20 text-red-300 border-red-500/30',
                              'Neonatal Intensive Care Unit (NICU)': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
                              'Pediatric Intensive Care Unit (PICU)': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
                            };
                            const unitIcons: Record<string, string> = {
                              'ICU': '🏥', 'ER': '🚨', 'NICU': '👶', 'PICU': '🫀',
                              'Emergency Room (ER)': '🚨',
                              'Intensive Care Unit (ICU)': '🏥',
                              'Neonatal Intensive Care Unit (NICU)': '👶',
                              'Pediatric Intensive Care Unit (PICU)': '🫀',
                            };
                            // Extract abbreviation from full name
                            const abbr = u?.includes('(') ? u.match(/\(([^)]+)\)/)?.[1] : u;
                            return u ? (
                              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                unitStyles[u] || unitStyles[abbr || ''] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'
                              }`}>
                                {unitIcons[u] || unitIcons[abbr || ''] || '📍'} {abbr || u}
                              </span>
                            ) : null;
                          })()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${getStatusStyle(patient.status)}`}>
                          {patient.status}
                        </span>
                        {patient.allergies.length > 0 && (
                          <span className="text-[9px] text-red-400 font-semibold">⚠ ALLERGY</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom: Settings ───────────────────────────────────────────────── */}
      <div className="relative z-10 p-3 border-t border-white/10 bg-black/20 backdrop-blur-xl">
        <button
          onClick={() => dispatch({ type: 'SET_VIEW', view: 'settings' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
            state.currentView === 'settings'
              ? `bg-gradient-to-r ${theme.navActive} text-white shadow-lg ${theme.glow}`
              : `${theme.text} hover:bg-white/10 hover:text-white`
          }`}
        >
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </div>
    </aside>
  );
}

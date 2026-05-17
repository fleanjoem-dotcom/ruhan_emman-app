import React, { useMemo } from 'react';
import {
  Users, AlertTriangle, HeartPulse, FlaskConical, Pill,
  Stethoscope, Activity, Clock, CheckCircle2, TrendingUp,
  ChevronRight, User, Syringe, PackageCheck, StickyNote,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getRoleTheme } from '@/utils/roleTheme';

function StatCard({ label, value, sub, icon, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; color: string;
}) {
  return (
    <div className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden`}>
      <div className={`absolute top-0 right-0 w-24 h-24 ${color} rounded-full blur-2xl opacity-30 pointer-events-none`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${color} bg-opacity-20`}>{icon}</div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ── Physician Overview ────────────────────────────────────────────────────────
function PhysicianOverview() {
  const { state, dispatch, getAccessiblePatients } = useApp();
  const theme = getRoleTheme('02');
  const patients = getAccessiblePatients();

  const stats = useMemo(() => ({
    total:     patients.length,
    critical:  patients.filter(p => p.status === 'Critical').length,
    atRisk:    patients.filter(p => p.status === 'At Risk').length,
    stable:    patients.filter(p => p.status === 'Stable' || p.status === 'Recovering').length,
  }), [patients]);

  const criticalPatients = patients.filter(p => p.status === 'Critical' || p.status === 'At Risk');
  const pendingLabs = patients.flatMap(p =>
    p.labs.filter(l => l.status === 'pending' || l.status === 'ordered').map(l => ({ ...l, patientName: p.name, patientId: p.id }))
  ).slice(0, 5);
  const recentNotes = patients.flatMap(p =>
    p.notes.filter(n => n.type === 'physician' || n.type === 'progress').map(n => ({ ...n, patientName: p.name }))
  ).sort((a, b) => b.timestamp - a.timestamp).slice(0, 4);

  const selectPatient = (pid: string) => dispatch({ type: 'SELECT_PATIENT', patientId: pid });

  return (
    <div className="space-y-5">
      {/* Greeting */}
      <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl p-5 relative overflow-hidden ${theme.glow}`}>
        <div className={`absolute top-0 right-0 w-64 h-64 ${theme.bgFaint} rounded-full blur-3xl pointer-events-none`} />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 bg-gradient-to-br ${theme.gradient} rounded-xl shadow-lg`}>
              <Stethoscope className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className={`text-xs font-semibold ${theme.text} uppercase tracking-widest`}>Physician Dashboard</p>
              <h2 className="text-xl font-bold text-white mt-0.5">
                {getGreeting()}, Dr. {state.currentUser?.name?.split(' ').pop()}
              </h2>
              <p className="text-gray-400 text-sm mt-0.5">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className={`text-right`}>
            <p className={`text-xs ${theme.text}`}>Unit: <span className="text-white font-semibold">{state.currentUser?.unit || 'All Units'}</span></p>
            <p className={`text-xs ${theme.text} mt-0.5`}>Active Patients: <span className="text-white font-semibold">{stats.total}</span></p>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="My Patients"  value={stats.total}    icon={<Users     className="w-5 h-5 text-green-400"  />} color="bg-green-500"  />
        <StatCard label="Critical"     value={stats.critical}  icon={<AlertTriangle className="w-5 h-5 text-red-400"   />} color="bg-red-500"    sub={stats.critical > 0 ? 'Requires attention' : 'All clear'} />
        <StatCard label="At Risk"      value={stats.atRisk}    icon={<Activity  className="w-5 h-5 text-orange-400"/>} color="bg-orange-500" />
        <StatCard label="Stable"       value={stats.stable}    icon={<CheckCircle2 className="w-5 h-5 text-blue-400"  />} color="bg-blue-500"   />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Patient Roster */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-green-400" />
              <span className="text-sm font-bold text-white">My Patient Roster</span>
            </div>
            <span className="text-xs text-gray-500">{patients.length} patients</span>
          </div>
          <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
            {patients.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No patients assigned yet.</p>
                <p className="text-gray-500 text-xs mt-1">Patients who select you will appear here.</p>
              </div>
            ) : patients.map(p => {
              const statusColor = p.status === 'Critical' ? 'text-red-400 bg-red-500/10 border-red-500/30'
                : p.status === 'At Risk' ? 'text-orange-400 bg-orange-500/10 border-orange-500/30'
                : p.status === 'Recovering' ? 'text-blue-400 bg-blue-500/10 border-blue-500/30'
                : 'text-green-400 bg-green-500/10 border-green-500/30';
              const lastVital = p.vitals.sort((a,b) => (b.timestamp??0)-(a.timestamp??0))[0];
              return (
                <button
                  key={p.id}
                  onClick={() => selectPatient(p.id)}
                  className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-600 to-teal-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {p.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                    <p className="text-[11px] text-gray-500">{p.diagnosis} · {p.ward} · Bed {p.bed}</p>
                    {lastVital && (
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        HR: {lastVital.heartRate} · BP: {lastVital.bloodPressureSystolic}/{lastVital.bloodPressureDiastolic} · SpO2: {lastVital.spO2}%
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 ${statusColor}`}>{p.status}</span>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors flex-shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Critical / At Risk */}
          <div className="bg-red-500/5 border border-red-500/20 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-red-500/20 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-sm font-bold text-white">Priority Patients</span>
              {criticalPatients.length > 0 && <span className="ml-auto text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full animate-pulse">{criticalPatients.length}</span>}
            </div>
            <div className="divide-y divide-red-500/10 max-h-40 overflow-y-auto">
              {criticalPatients.length === 0 ? (
                <p className="px-4 py-4 text-xs text-gray-500 text-center">No critical or at-risk patients</p>
              ) : criticalPatients.map(p => (
                <button key={p.id} onClick={() => selectPatient(p.id)}
                  className="w-full px-4 py-2.5 flex items-center gap-2 hover:bg-red-500/10 transition-colors text-left">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${p.status === 'Critical' ? 'bg-red-400 animate-pulse' : 'bg-orange-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                    <p className="text-[10px] text-gray-500 truncate">{p.diagnosis}</p>
                  </div>
                  <span className={`text-[10px] font-bold ${p.status === 'Critical' ? 'text-red-400' : 'text-orange-400'}`}>{p.status}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Pending Labs */}
          <div className="bg-violet-500/5 border border-violet-500/20 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-violet-500/20 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-violet-400" />
              <span className="text-sm font-bold text-white">Pending Labs</span>
              {pendingLabs.length > 0 && <span className="ml-auto text-xs bg-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">{pendingLabs.length}</span>}
            </div>
            <div className="divide-y divide-violet-500/10 max-h-36 overflow-y-auto">
              {pendingLabs.length === 0 ? (
                <p className="px-4 py-4 text-xs text-gray-500 text-center">No pending lab orders</p>
              ) : pendingLabs.map(lab => (
                <button key={lab.id} onClick={() => selectPatient(lab.patientId)}
                  className="w-full px-4 py-2.5 flex items-center gap-2 hover:bg-violet-500/10 transition-colors text-left">
                  <FlaskConical className="w-3 h-3 text-violet-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{lab.type}</p>
                    <p className="text-[10px] text-gray-500 truncate">{lab.patientName}</p>
                  </div>
                  <span className="text-[10px] text-violet-400 font-semibold capitalize">{lab.status}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Notes */}
      {recentNotes.length > 0 && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-white/10 flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-white">Recent Clinical Notes</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/5">
            {recentNotes.map(note => (
              <div key={note.id} className="px-5 py-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-amber-300">{note.patientName}</span>
                  <span className="text-[10px] text-gray-500">
                    {new Date(note.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-xs text-gray-300 line-clamp-2">{note.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Nurse Overview ────────────────────────────────────────────────────────────
function NurseOverview() {
  const { state, dispatch, getAccessiblePatients } = useApp();
  const theme = getRoleTheme('03');
  const patients = getAccessiblePatients();

  const stats = useMemo(() => ({
    total:    patients.length,
    critical: patients.filter(p => p.status === 'Critical').length,
    medsDue:  patients.reduce((sum, p) => sum + p.medications.filter(m => m.status === 'verified' || m.status === 'overdue').length, 0),
    vitalsNeeded: patients.filter(p => p.vitals.length === 0).length,
  }), [patients]);

  const selectPatient = (pid: string) => dispatch({ type: 'SELECT_PATIENT', patientId: pid });

  return (
    <div className="space-y-5">
      <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl p-5 relative overflow-hidden`}>
        <div className={`absolute top-0 right-0 w-48 h-48 ${theme.bgFaint} rounded-full blur-3xl pointer-events-none`} />
        <div className="relative flex items-center gap-4">
          <div className={`p-3 bg-gradient-to-br ${theme.gradient} rounded-xl`}>
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className={`text-xs font-semibold ${theme.text} uppercase tracking-widest`}>Nursing Station</p>
            <h2 className="text-xl font-bold text-white">{getGreeting()}, {state.currentUser?.name?.split(' ')[0]}</h2>
            <p className="text-gray-400 text-sm mt-0.5">Ward: <span className="text-white font-semibold">{state.currentUser?.assignedWard || state.currentUser?.unit || 'All'}</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Patients"     value={stats.total}        icon={<Users     className="w-5 h-5 text-pink-400"   />} color="bg-pink-500"   />
        <StatCard label="Critical"     value={stats.critical}     icon={<AlertTriangle className="w-5 h-5 text-red-400" />} color="bg-red-500"    />
        <StatCard label="Meds Due"     value={stats.medsDue}      icon={<Syringe   className="w-5 h-5 text-amber-400" />} color="bg-amber-500"  />
        <StatCard label="Need Vitals"  value={stats.vitalsNeeded} icon={<HeartPulse className="w-5 h-5 text-blue-400" />} color="bg-blue-500"   />
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-white/10 flex items-center gap-2">
          <Users className="w-4 h-4 text-pink-400" />
          <span className="text-sm font-bold text-white">Ward Patient List</span>
        </div>
        <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
          {patients.length === 0 ? (
            <div className="p-8 text-center"><Users className="w-8 h-8 text-gray-600 mx-auto mb-2" /><p className="text-gray-400 text-sm">No patients in your ward.</p></div>
          ) : patients.map(p => {
            const medsDue = p.medications.filter(m => m.status === 'verified' || m.status === 'overdue').length;
            const needsVitals = p.vitals.length === 0;
            return (
              <button key={p.id} onClick={() => selectPatient(p.id)}
                className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors text-left group">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {p.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                  <p className="text-[11px] text-gray-500">{p.diagnosis} · Bed {p.bed}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {medsDue > 0 && <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded-full font-semibold">{medsDue} meds</span>}
                  {needsVitals && <span className="text-[10px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded-full font-semibold">vitals</span>}
                  {p.status === 'Critical' && <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full font-semibold animate-pulse">CRITICAL</span>}
                </div>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Pharmacist Overview ───────────────────────────────────────────────────────
function PharmacistOverview() {
  const { state, dispatch, getAccessiblePatients } = useApp();
  const theme = getRoleTheme('04');
  const patients = getAccessiblePatients();

  const allMeds = useMemo(() => patients.flatMap(p =>
    p.medications.map(m => ({ ...m, patientName: p.name, patientId: p.id }))
  ), [patients]);

  const pending   = allMeds.filter(m => m.status === 'ordered');
  const verified  = allMeds.filter(m => m.status === 'verified');
  const administered = allMeds.filter(m => m.status === 'administered');

  const selectPatient = (pid: string) => dispatch({ type: 'SELECT_PATIENT', patientId: pid });

  return (
    <div className="space-y-5">
      <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl p-5 relative overflow-hidden`}>
        <div className={`absolute top-0 right-0 w-48 h-48 ${theme.bgFaint} rounded-full blur-3xl pointer-events-none`} />
        <div className="relative flex items-center gap-4">
          <div className={`p-3 bg-gradient-to-br ${theme.gradient} rounded-xl`}>
            <PackageCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className={`text-xs font-semibold ${theme.text} uppercase tracking-widest`}>Pharmacy Dashboard</p>
            <h2 className="text-xl font-bold text-white">{getGreeting()}, {state.currentUser?.name?.split(' ')[0]}</h2>
            <p className="text-gray-400 text-sm mt-0.5">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Patients"  value={patients.length}     icon={<Users        className="w-5 h-5 text-amber-400"  />} color="bg-amber-500"  />
        <StatCard label="Pending Orders"  value={pending.length}      icon={<Clock        className="w-5 h-5 text-red-400"    />} color="bg-red-500"    sub={pending.length > 0 ? 'Awaiting verification' : undefined} />
        <StatCard label="Verified"        value={verified.length}     icon={<CheckCircle2 className="w-5 h-5 text-green-400"  />} color="bg-green-500"  />
        <StatCard label="Administered"    value={administered.length} icon={<Syringe      className="w-5 h-5 text-blue-400"   />} color="bg-blue-500"   />
      </div>

      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-white/10 flex items-center gap-2">
          <Pill className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-bold text-white">Medication Order Queue</span>
          {pending.length > 0 && <span className="ml-auto text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full animate-pulse">{pending.length} pending</span>}
        </div>
        <div className="divide-y divide-white/5 max-h-80 overflow-y-auto">
          {pending.length === 0 ? (
            <div className="p-8 text-center"><CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" /><p className="text-gray-400 text-sm">No pending medication orders.</p></div>
          ) : pending.map(m => (
            <button key={m.id} onClick={() => selectPatient(m.patientId)}
              className="w-full px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors text-left group">
              <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg flex-shrink-0">
                <Pill className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{m.name} <span className="text-gray-400 font-normal">{m.dose}</span></p>
                <p className="text-[11px] text-gray-500">{m.patientName} · {m.route} · {m.frequency}</p>
                <p className="text-[10px] text-gray-600">Prescribed by: {m.prescribedBy || 'Physician'}</p>
              </div>
              <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold flex-shrink-0">Pending</span>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-colors" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function ClinicalOverview() {
  const { state } = useApp();
  const role = state.currentUser?.roleCode;
  if (role === '02') return <PhysicianOverview />;
  if (role === '03') return <NurseOverview />;
  if (role === '04') return <PharmacistOverview />;
  return null;
}

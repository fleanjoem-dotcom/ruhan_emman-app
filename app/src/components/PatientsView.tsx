import { useState } from 'react';
import {
  Search, User, Bed, Stethoscope, Calendar,
  AlertTriangle, ChevronRight, Filter, Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getRoleTheme } from '@/utils/roleTheme';

export default function PatientsView() {
  const { dispatch, getActiveAlerts, getAccessiblePatients, state } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const theme = getRoleTheme(state.currentUser?.roleCode);

  const activeAlerts = getActiveAlerts();

  const filteredPatients = getAccessiblePatients().filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusStyles: Record<string, { badge: string; dot: string }> = {
    Critical:   { badge: 'bg-red-500/20 text-red-300 border-red-500/30 shadow-red-500/20',     dot: 'bg-red-500' },
    'At Risk':  { badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30',               dot: 'bg-orange-500' },
    Recovering: { badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',                     dot: 'bg-blue-500' },
    Stable:     { badge: 'bg-green-500/20 text-green-300 border-green-500/30 shadow-green-500/20', dot: 'bg-green-500' },
  };

  const getStyle = (status: string) => statusStyles[status] ?? statusStyles.Stable;

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-xl blur-lg opacity-60 animate-pulse`} />
            <div className={`relative p-3 bg-gradient-to-br ${theme.gradient} rounded-xl shadow-xl`}>
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Patients</h2>
            <p className={`text-sm ${theme.text}`}>{filteredPatients.length} records accessible</p>
          </div>
        </div>
      </div>

      {/* ── Search & Filters ── */}
      <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl shadow-2xl p-4`}>
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${theme.text}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID, or diagnosis…"
              className={`w-full pl-9 pr-3 py-2.5 bg-white/10 border ${theme.border} rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[${theme.hex}] focus:border-transparent transition-all`}
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${theme.text} pointer-events-none`} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`pl-9 pr-8 py-2.5 bg-white/10 border ${theme.border} rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-[${theme.hex}] appearance-none cursor-pointer`}
            >
              <option value="all"       className="bg-gray-900">All Status</option>
              <option value="Stable"    className="bg-gray-900">Stable</option>
              <option value="Critical"  className="bg-gray-900">Critical</option>
              <option value="At Risk"   className="bg-gray-900">At Risk</option>
              <option value="Recovering" className="bg-gray-900">Recovering</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Patient Cards ── */}
      <div className="grid gap-3">
        {filteredPatients.map((patient) => {
          const patientAlerts = activeAlerts.filter((a) => a.patientId === patient.id && !a.acknowledged);
          const latestVitals  = patient.vitals[patient.vitals.length - 1];
          const style         = getStyle(patient.status);
          const isCritical    = patient.status === 'Critical';

          return (
            <button
              key={patient.id}
              onClick={() => {
                dispatch({ type: 'SELECT_PATIENT', patientId: patient.id });
                dispatch({ type: 'SET_VIEW', view: 'dashboard' });
              }}
              className={`group w-full text-left bg-white/5 backdrop-blur-xl border rounded-2xl shadow-xl p-5 transition-all duration-300 hover:bg-white/10 hover:scale-[1.005] ${
                isCritical ? `border-red-500/40 shadow-red-500/10 hover:shadow-red-500/20` : `${theme.border} hover:${theme.glow}`
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Left: avatar + info */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-full blur opacity-50 group-hover:opacity-80 transition-opacity`} />
                    <div className={`relative w-12 h-12 rounded-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                      {patient.name.charAt(0)}
                    </div>
                    {/* Status dot */}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-gray-900 ${style.dot} ${isCritical ? 'animate-pulse' : ''}`} />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    {/* Name row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-white">{patient.name}</h3>
                      <span className={`text-[10px] font-mono ${theme.text} ${theme.bgFaint} px-2 py-0.5 rounded-full border ${theme.border}`}>
                        {patient.id}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shadow-sm ${style.badge}`}>
                        {patient.status}
                      </span>
                      {patientAlerts.length > 0 && (
                        <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-300 border border-red-500/30 rounded-full text-[10px] font-semibold animate-pulse">
                          <AlertTriangle className="w-3 h-3" />
                          {patientAlerts.length} alert{patientAlerts.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-white/60">
                      <span className="flex items-center gap-1"><Bed className={`w-3 h-3 ${theme.text}`} />{patient.bed}</span>
                      <span>{patient.age}y · {patient.gender}</span>
                      <span className="flex items-center gap-1"><Stethoscope className={`w-3 h-3 ${theme.text}`} />{patient.assignedPhysicianName}</span>
                      <span className="flex items-center gap-1"><Calendar className={`w-3 h-3 ${theme.text}`} />Admitted {patient.admitDate}</span>
                    </div>

                    {/* Diagnosis */}
                    <p className="text-sm text-purple-200 mt-1.5">{patient.diagnosis}</p>

                    {/* Allergies */}
                    {patient.allergies.length > 0 && (
                      <p className="text-xs text-red-300 mt-1 font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse" />
                        Allergies: {patient.allergies.join(', ')}
                      </p>
                    )}

                    {/* Quick Vitals */}
                    {latestVitals && (
                      <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-white/10">
                        {[
                          { label: 'Temp',  value: `${latestVitals.temperature}°C` },
                          { label: 'HR',    value: `${latestVitals.heartRate} bpm` },
                          { label: 'BP',    value: `${latestVitals.bloodPressureSystolic}/${latestVitals.bloodPressureDiastolic}` },
                          { label: 'SpO₂',  value: `${latestVitals.spO2}%` },
                        ].map(({ label, value }) => (
                          <div key={label} className="flex items-center gap-1.5">
                            <span className="text-[10px] text-purple-400 font-medium">{label}</span>
                            <span className="text-xs font-bold text-white">{value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ChevronRight className="w-5 h-5 text-purple-400 flex-shrink-0 self-center group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Empty State ── */}
      {filteredPatients.length === 0 && (
        <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl shadow-2xl p-12 text-center`}>
          <div className="relative inline-block mb-4">
            <div className={`absolute inset-0 ${theme.bgFaint.replace('/10', '/30')} rounded-full blur-xl animate-pulse`} />
            <div className={`relative p-4 ${theme.bgFaint} border ${theme.border} rounded-full`}>
              <User className={`w-8 h-8 ${theme.text}`} />
            </div>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">No Patients Found</h3>
          <p className={`text-sm ${theme.text}`}>No patients match your current search or filter criteria.</p>
        </div>
      )}
    </div>
  );
}

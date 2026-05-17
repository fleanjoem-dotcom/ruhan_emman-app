import React, { useMemo } from 'react';
import {
  Activity,
  Pill,
  FlaskConical,
  StickyNote,
  AlertTriangle,
  HeartPulse,
  Stethoscope,
  Clock,
  User,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getRoleTheme } from '@/utils/roleTheme';
import type { Patient } from '@/types';

interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'vital' | 'medication' | 'lab' | 'note' | 'alert';
  title: string;
  subtitle?: string;
  detail?: string;
  severity?: 'normal' | 'warning' | 'critical';
  by?: string;
}

function buildTimeline(patient: Patient): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  // ── Vital signs ────────────────────────────────────────────────────────────
  patient.vitals.forEach(v => {
    const hasCritical =
      v.temperature > 38.5 || v.temperature < 35.5 ||
      v.heartRate > 120 || v.heartRate < 50 ||
      v.spO2 < 92 || v.respiration > 28;
    events.push({
      id: v.id,
      timestamp: v.timestamp ?? Date.now(),
      type: 'vital',
      title: 'Vital Signs Recorded',
      subtitle: `T:${v.temperature}°C · HR:${v.heartRate} · BP:${v.bloodPressureSystolic}/${v.bloodPressureDiastolic} · SpO2:${v.spO2}%`,
      detail: `Pain: ${v.pain}/10 · Resp: ${v.respiration}/min`,
      severity: hasCritical ? 'critical' : 'normal',
      by: v.recordedBy,
    });
  });

  // ── Medications ─────────────────────────────────────────────────────────────
  patient.medications.forEach(m => {
    events.push({
      id: m.id,
      timestamp: Date.now() - Math.random() * 86400000 * 3, // approximate
      type: 'medication',
      title: m.status === 'administered'
        ? `Medication Administered`
        : m.status === 'discontinued'
        ? `Medication Discontinued`
        : m.status === 'verified'
        ? `Medication Verified`
        : `Medication Ordered`,
      subtitle: `${m.name} ${m.dose} — ${m.route}`,
      detail: `${m.frequency} · ${m.instructions ?? ''}`,
      severity: m.status === 'discontinued' ? 'warning' : 'normal',
      by: m.administeredBy ?? m.prescribedBy ?? 'Physician',
    });
  });

  // ── Lab orders ──────────────────────────────────────────────────────────────
  patient.labs.forEach(lab => {
    const hasCritical = lab.tests.some(t => t.flag === 'critical');
    events.push({
      id: lab.id,
      timestamp: new Date(lab.orderedDate).getTime() || Date.now() - Math.random() * 86400000 * 2,
      type: 'lab',
      title: lab.status === 'final' ? 'Lab Results Available' : 'Lab Test Ordered',
      subtitle: lab.type,
      detail: lab.status === 'final' && hasCritical
        ? '⚠ Critical values detected'
        : lab.notes ?? `Status: ${lab.status}`,
      severity: hasCritical ? 'critical' : lab.status === 'final' ? 'normal' : 'warning',
      by: lab.orderedBy,
    });
  });

  // ── Clinical notes ──────────────────────────────────────────────────────────
  patient.notes.forEach(note => {
    events.push({
      id: note.id,
      timestamp: note.timestamp ?? Date.now() - Math.random() * 86400000 * 4,
      type: 'note',
      title: note.type === 'physician'
        ? 'Physician Progress Note'
        : note.type === 'nurse'
        ? 'Nursing Note'
        : note.type === 'pharmacy'
        ? 'Pharmacy Note'
        : 'Clinical Note',
      subtitle: note.subject || note.content.slice(0, 60) + (note.content.length > 60 ? '...' : ''),
      by: note.author,
    });
  });

  // ── Sort newest first ───────────────────────────────────────────────────────
  return events.sort((a, b) => b.timestamp - a.timestamp);
}

// ── Event type styles ─────────────────────────────────────────────────────────
const EVENT_STYLES: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  vital:      { icon: <HeartPulse className="w-4 h-4" />,    color: 'text-emerald-400',  bg: 'bg-emerald-500/20',  border: 'border-emerald-500/40' },
  medication: { icon: <Pill className="w-4 h-4" />,          color: 'text-sky-400',      bg: 'bg-sky-500/20',      border: 'border-sky-500/40' },
  lab:        { icon: <FlaskConical className="w-4 h-4" />,   color: 'text-violet-400',  bg: 'bg-violet-500/20',   border: 'border-violet-500/40' },
  note:       { icon: <StickyNote className="w-4 h-4" />,     color: 'text-amber-400',   bg: 'bg-amber-500/20',    border: 'border-amber-500/40' },
  alert:      { icon: <AlertTriangle className="w-4 h-4" />,  color: 'text-red-400',     bg: 'bg-red-500/20',      border: 'border-red-500/40' },
};

const SEVERITY_BORDER: Record<string, string> = {
  normal:   'border-white/10',
  warning:  'border-orange-500/30',
  critical: 'border-red-500/40',
};

function formatTimeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function PatientTimeline() {
  const { state, getAccessiblePatients } = useApp();
  const theme = getRoleTheme(state.currentUser?.roleCode);

  const patient = state.patients.find(p => p.id === state.selectedPatientId);
  const accessible = getAccessiblePatients();

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl p-12 text-center max-w-md`}>
          <div className="relative inline-block mb-6">
            <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} rounded-full blur-xl opacity-40 animate-pulse`} />
            <div className={`relative p-5 bg-gradient-to-br ${theme.gradient} rounded-full`}>
              <Clock className="w-10 h-10 text-white" />
            </div>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Patient Timeline</h3>
          <p className={`${theme.text} text-sm`}>Select a patient from the sidebar to view their complete clinical history.</p>
        </div>
      </div>
    );
  }

  const events = buildTimeline(patient);
  const eventCounts = {
    vital:      events.filter(e => e.type === 'vital').length,
    medication: events.filter(e => e.type === 'medication').length,
    lab:        events.filter(e => e.type === 'lab').length,
    note:       events.filter(e => e.type === 'note').length,
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className={`bg-white/5 backdrop-blur-xl border ${theme.border} rounded-2xl p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 bg-gradient-to-br ${theme.gradient} rounded-xl`}>
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Clinical Timeline</h2>
              <p className={`text-xs ${theme.text}`}>{patient.name} · {patient.id} · {events.length} events</p>
            </div>
          </div>
          {/* Summary pills */}
          <div className="flex flex-wrap gap-2">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-300">
              <HeartPulse className="w-3 h-3" />{eventCounts.vital} Vitals
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-[11px] font-semibold text-sky-300">
              <Pill className="w-3 h-3" />{eventCounts.medication} Meds
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[11px] font-semibold text-violet-300">
              <FlaskConical className="w-3 h-3" />{eventCounts.lab} Labs
            </span>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-[11px] font-semibold text-amber-300">
              <StickyNote className="w-3 h-3" />{eventCounts.note} Notes
            </span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      {events.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
          <Activity className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">No Events Yet</p>
          <p className="text-gray-400 text-sm">Clinical events will appear here as they are recorded.</p>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[27px] top-0 bottom-0 w-px bg-gradient-to-b from-white/20 via-white/10 to-transparent" />

          <div className="space-y-3">
            {events.map((event, idx) => {
              const style = EVENT_STYLES[event.type];
              const isCritical = event.severity === 'critical';

              return (
                <div key={event.id} className="flex gap-4 relative">
                  {/* Icon bubble on the timeline line */}
                  <div className={`flex-shrink-0 w-[54px] flex items-start justify-center pt-3.5`}>
                    <div className={`relative p-2 rounded-full border ${style.bg} ${style.border} ${isCritical ? 'animate-pulse' : ''}`}>
                      <span className={style.color}>{style.icon}</span>
                      {isCritical && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-gray-900" />
                      )}
                    </div>
                  </div>

                  {/* Event card */}
                  <div className={`flex-1 bg-white/5 backdrop-blur-xl border ${SEVERITY_BORDER[event.severity ?? 'normal']} rounded-xl p-3.5 transition-all`}>
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <div className="flex-1 min-w-0">
                        <span className={`text-xs font-bold ${style.color}`}>{event.title}</span>
                        {event.subtitle && (
                          <p className="text-sm font-semibold text-white mt-0.5">{event.subtitle}</p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-[11px] text-white/60">{formatTimeAgo(event.timestamp)}</p>
                        <p className="text-[10px] text-gray-500">{formatDateTime(event.timestamp)}</p>
                      </div>
                    </div>

                    {event.detail && (
                      <p className="text-[11px] text-gray-400 mt-1">{event.detail}</p>
                    )}

                    {event.by && (
                      <div className="flex items-center gap-1 mt-2">
                        <User className="w-2.5 h-2.5 text-gray-500" />
                        <span className="text-[10px] text-gray-500">{event.by}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Timeline end — admission marker */}
            <div className="flex gap-4 relative">
              <div className="flex-shrink-0 w-[54px] flex items-start justify-center pt-3.5">
                <div className="p-2 rounded-full border bg-gray-500/20 border-gray-500/40">
                  <Stethoscope className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              <div className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3.5 mb-2">
                <span className="text-xs font-bold text-gray-400">Patient Admitted</span>
                <p className="text-sm text-white mt-0.5">{patient.diagnosis}</p>
                <p className="text-[11px] text-gray-500 mt-1">Admitted: {patient.admitDate} · {patient.ward}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

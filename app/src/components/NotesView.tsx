import { useState } from 'react';
import {
  StickyNote, Send, Stethoscope, User, FileText,
  ChevronDown, PenLine, Lock, Clock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Patient } from '@/types';

interface NotesViewProps {
  patient: Patient;
}

// ── Per-role note type definitions ──────────────────────────────────────────
const ROLE_NOTE_TYPES = {
  physician: [
    { value: 'physician',     label: 'Physician Evaluation',  color: 'text-blue-300   bg-blue-500/20   border-blue-500/40' },
    { value: 'progress',      label: 'Progress Note',         color: 'text-indigo-300 bg-indigo-500/20 border-indigo-500/40' },
    { value: 'consultation',  label: 'Consultation Note',     color: 'text-cyan-300   bg-cyan-500/20   border-cyan-500/40' },
    { value: 'discharge',     label: 'Discharge Summary',     color: 'text-purple-300 bg-purple-500/20 border-purple-500/40' },
  ],
  nurse: [
    { value: 'nursing',       label: 'Nursing Assessment',    color: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40' },
    { value: 'observation',   label: 'Patient Observation',   color: 'text-green-300   bg-green-500/20   border-green-500/40' },
    { value: 'incident',      label: 'Incident / Safety',     color: 'text-orange-300  bg-orange-500/20  border-orange-500/40' },
  ],
} as const;

type NoteType = typeof ROLE_NOTE_TYPES.physician[number]['value'] | typeof ROLE_NOTE_TYPES.nurse[number]['value'];

// Note display colors (dark mode)
function getNoteStyle(type: string) {
  const map: Record<string, { border: string; badge: string; icon: string }> = {
    physician:    { border: 'border-blue-500/30',    badge: 'bg-blue-500/20 text-blue-300',     icon: 'text-blue-400' },
    progress:     { border: 'border-indigo-500/30',  badge: 'bg-indigo-500/20 text-indigo-300', icon: 'text-indigo-400' },
    consultation: { border: 'border-cyan-500/30',    badge: 'bg-cyan-500/20 text-cyan-300',     icon: 'text-cyan-400' },
    discharge:    { border: 'border-purple-500/30',  badge: 'bg-purple-500/20 text-purple-300', icon: 'text-purple-400' },
    nursing:      { border: 'border-emerald-500/30', badge: 'bg-emerald-500/20 text-emerald-300',icon: 'text-emerald-400' },
    observation:  { border: 'border-green-500/30',   badge: 'bg-green-500/20 text-green-300',   icon: 'text-green-400' },
    incident:     { border: 'border-orange-500/30',  badge: 'bg-orange-500/20 text-orange-300', icon: 'text-orange-400' },
    pharmacy:     { border: 'border-amber-500/30',   badge: 'bg-amber-500/20 text-amber-300',   icon: 'text-amber-400' },
  };
  return map[type] ?? { border: 'border-white/10', badge: 'bg-white/10 text-gray-300', icon: 'text-gray-400' };
}

function getNoteLabel(type: string) {
  const labels: Record<string, string> = {
    physician:    'Physician Evaluation',
    progress:     'Progress Note',
    consultation: 'Consultation Note',
    discharge:    'Discharge Summary',
    nursing:      'Nursing Assessment',
    observation:  'Patient Observation',
    incident:     'Incident / Safety',
    pharmacy:     'Pharmacy Note',
  };
  return labels[type] ?? type;
}

function getNoteIcon(type: string, className?: string) {
  const cls = className ?? 'w-4 h-4';
  switch (type) {
    case 'physician':
    case 'progress':
    case 'consultation':
    case 'discharge':
      return <Stethoscope className={cls} />;
    case 'nursing':
    case 'observation':
    case 'incident':
      return <User className={cls} />;
    default:
      return <FileText className={cls} />;
  }
}

export default function NotesView({ patient }: NotesViewProps) {
  const { state, dispatch } = useApp();

  const role       = state.currentUser?.roleCode ?? '';
  const isPatient    = role === '00';
  const isPhysician  = role === '02';
  const isNurse      = role === '03';
  const isPharmacist = role === '04';

  // Pharmacist has NO notes tab — but if they somehow reach this, show access denied
  if (isPharmacist) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh]">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-10 text-center max-w-sm">
          <Lock className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">Not Available</h3>
          <p className="text-gray-400 text-sm">
            Pharmacists do not have access to clinical note creation. Use the Rx Orders tab to manage medications.
          </p>
        </div>
      </div>
    );
  }

  const noteTypes = isPhysician ? ROLE_NOTE_TYPES.physician : isNurse ? ROLE_NOTE_TYPES.nurse : [];
  const [selectedType, setSelectedType] = useState<NoteType>(noteTypes[0]?.value as NoteType ?? 'physician');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');

  const canAddNotes = isPhysician || isNurse;

  const handleAddNote = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 400));

    dispatch({
      type: 'ADD_NOTE',
      patientId: patient.id,
      note: {
        id:        `N-${Date.now()}`,
        author:    state.currentUser?.name ?? 'Unknown',
        role:      state.currentUser?.role  ?? 'Unknown',
        timestamp: Date.now(),
        type:      selectedType as any,
        subject:   subject.trim() || undefined,
        content:   content.trim(),
      },
    });

    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id:        `LOG-${Date.now()}`,
        userId:    state.currentUser?.id   ?? '',
        userName:  state.currentUser?.name ?? '',
        action:    'NOTE_ADDED',
        resource:  patient.id,
        timestamp: Date.now(),
        details:   `${getNoteLabel(selectedType)} added for ${patient.name}`,
      },
    });

    setContent('');
    setSubject('');
    setSubmitting(false);
  };

  // ── Note visibility rules by role ─────────────────────────────────────────
  // Physician: sees ALL notes (full clinical picture)
  // Nurse: sees nursing notes (own) + physician clinical notes (to coordinate care)
  //         Does NOT see physician's private progress notes that are order-only
  // Patient: sees physician evaluations + nursing assessments ONLY
  //          NO alerts, NO discharge summaries, NO incident reports, NO pharmacy notes
  // Pharmacist: BLOCKED (handled above)
  const allNotes = [...patient.notes].sort((a, b) => b.timestamp - a.timestamp);

  const PHYSICIAN_CLINICAL_TYPES = ['physician', 'progress', 'consultation', 'discharge'];
  const NURSE_VISIBLE_TYPES      = ['nursing', 'observation', 'incident', 'physician', 'progress', 'consultation'];
  const PATIENT_VISIBLE_TYPES    = ['physician', 'progress', 'nursing', 'observation'];

  let visibleNotes = allNotes;
  if (isNurse)    visibleNotes = allNotes.filter(n => NURSE_VISIBLE_TYPES.includes(n.type));
  if (isPatient)  visibleNotes = allNotes.filter(n => PATIENT_VISIBLE_TYPES.includes(n.type));

  const displayedNotes = filterType === 'all'
    ? visibleNotes
    : visibleNotes.filter(n => n.type === filterType);

  // Role banner style
  const bannerStyle = isPhysician
    ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
    : isNurse
    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
    : 'bg-sky-500/10 border-sky-500/30 text-sky-300';

  return (
    <div className="space-y-4">
      {/* Role Banner */}
      <div className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${bannerStyle}`}>
        {isPhysician && <><Stethoscope className="w-4 h-4" /> Physician — write Evaluations, Progress Notes, Consultations, and Discharge Summaries.</>}
        {isNurse     && <><User        className="w-4 h-4" /> Nurse — write Nursing Assessments, Patient Observations, and Incident Reports.</>}
        {isPatient   && <><StickyNote  className="w-4 h-4" /> Your clinical notes from the care team — read only.</>}
      </div>

      {/* ── Add Note Form — physician & nurse only ─────────────────────────── */}
      {canAddNotes && (
        <div className={`bg-white/5 backdrop-blur-xl border ${
          isPhysician ? 'border-blue-500/20' : 'border-emerald-500/20'
        } rounded-2xl shadow-xl p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <div className={`p-1.5 rounded-lg ${isPhysician ? 'bg-blue-500/20' : 'bg-emerald-500/20'}`}>
              <PenLine className={`w-4 h-4 ${isPhysician ? 'text-blue-400' : 'text-emerald-400'}`} />
            </div>
            <h3 className="text-sm font-bold text-white">
              {isPhysician ? 'New Physician Note' : 'New Nursing Note'}
            </h3>
          </div>

          <div className="space-y-3">
            {/* Note type selector */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Note Type
              </label>
              <div className="flex flex-wrap gap-2">
                {noteTypes.map(nt => (
                  <button
                    key={nt.value}
                    type="button"
                    onClick={() => setSelectedType(nt.value as NoteType)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      selectedType === nt.value
                        ? nt.color
                        : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {nt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject line */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Subject / Title <span className="text-gray-500 normal-case">(optional)</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder={
                  isPhysician ? 'e.g. Post-operative Assessment, Day 3 Follow-up...'
                               : 'e.g. Morning Assessment, Fall Prevention Check...'
                }
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>

            {/* Note content */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Clinical Note
              </label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={
                  isPhysician
                    ? 'Document your clinical findings, assessment, and plan...'
                    : 'Document your nursing assessment, observations, and interventions...'
                }
                rows={5}
                className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none transition-all"
              />
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-gray-500">{content.length} characters</span>
                <span className="text-[10px] text-gray-500">
                  Signing as: <span className="text-white font-medium">{state.currentUser?.name}</span> · {state.currentUser?.role}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleAddNote}
                disabled={!content.trim() || submitting}
                className={`flex items-center gap-1.5 px-5 py-2.5 text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-40 shadow-lg ${
                  isPhysician
                    ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Saving...' : 'Sign & Save Note'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Notes list ─────────────────────────────────────────────────────── */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        {/* Header + filter */}
        <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-bold text-white">
              {isPatient ? 'My Clinical Notes' : 'Clinical Notes'}
            </span>
            <span className="text-[10px] text-gray-500 px-2 py-0.5 bg-white/5 rounded-full border border-white/10">
              {displayedNotes.length}
            </span>
          </div>

          {/* Filter by type — clinical staff only */}
          {!isPatient && patient.notes.length > 0 && (
            <div className="relative">
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
                className="pl-3 pr-8 py-1.5 bg-white/10 border border-white/20 rounded-lg text-xs text-white focus:outline-none appearance-none cursor-pointer"
              >
                <option value="all"         className="bg-gray-900">All Types</option>
                <option value="physician"   className="bg-gray-900">Physician Evaluation</option>
                <option value="progress"    className="bg-gray-900">Progress Notes</option>
                <option value="consultation"className="bg-gray-900">Consultations</option>
                <option value="discharge"   className="bg-gray-900">Discharge Summaries</option>
                <option value="nursing"     className="bg-gray-900">Nursing Assessments</option>
                <option value="observation" className="bg-gray-900">Patient Observations</option>
                <option value="incident"    className="bg-gray-900">Incident Reports</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
            </div>
          )}
        </div>

        {/* Notes */}
        <div className="divide-y divide-white/5">
          {displayedNotes.length === 0 ? (
            <div className="p-12 text-center">
              <StickyNote className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <p className="text-white font-semibold mb-1">No Notes Yet</p>
              <p className="text-gray-400 text-sm">
                {isPatient
                  ? 'Your care team has not added any notes yet.'
                  : 'No clinical notes recorded for this patient.'}
              </p>
            </div>
          ) : (
            displayedNotes.map(note => {
              const style = getNoteStyle(note.type);
              return (
                <div key={note.id} className={`p-5 border-l-2 hover:bg-white/3 transition-colors ${style.border}`}>
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className={`mt-0.5 flex-shrink-0 p-2 rounded-lg bg-white/5 ${style.icon}`}>
                      {getNoteIcon(note.type, 'w-4 h-4')}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">{note.author}</span>
                          <span className="text-[10px] text-gray-500">{note.role}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${style.badge} border-transparent`}>
                            {getNoteLabel(note.type)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-500">
                          <Clock className="w-3 h-3" />
                          {new Date(note.timestamp).toLocaleString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </div>
                      </div>

                      {/* Subject */}
                      {(note as any).subject && (
                        <p className="text-sm font-semibold text-white/90 mb-1.5">
                          {(note as any).subject}
                        </p>
                      )}

                      {/* Content */}
                      <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

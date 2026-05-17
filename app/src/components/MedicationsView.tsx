import React, { useState, useMemo } from 'react';
import {
  Pill, CheckCircle, Clock, AlertTriangle, XCircle, Syringe,
  Plus, Search, X, Package, FlaskConical, Bell, ClipboardCheck,
  User, Loader2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DRUG_CATALOG } from '@/data/drugCatalog';
import type { Patient, Medication, MedicationStatus } from '@/types';
import { toast } from 'sonner';

interface Props { patient: Patient; }

// ── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<MedicationStatus, { badge: string; icon: React.ReactNode }> = {
  ordered:      { badge: 'bg-sky-500/20    text-sky-300    border-sky-500/30',     icon: <Clock         className="w-4 h-4 text-sky-400 animate-pulse" /> },
  verified:     { badge: 'bg-teal-500/20   text-teal-300   border-teal-500/30',    icon: <CheckCircle   className="w-4 h-4 text-teal-400" /> },
  administered: { badge: 'bg-green-500/20  text-green-300  border-green-500/30',   icon: <CheckCircle   className="w-4 h-4 text-green-400" /> },
  scheduled:    { badge: 'bg-blue-500/20   text-blue-300   border-blue-500/30',    icon: <Clock         className="w-4 h-4 text-blue-400" /> },
  overdue:      { badge: 'bg-red-500/20    text-red-300    border-red-500/30',     icon: <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" /> },
  discontinued: { badge: 'bg-gray-500/20   text-gray-400   border-gray-500/30',   icon: <XCircle       className="w-4 h-4 text-gray-400" /> },
  prn:          { badge: 'bg-purple-500/20  text-purple-300 border-purple-500/30', icon: <Pill          className="w-4 h-4 text-purple-400" /> },
  pending:      { badge: 'bg-amber-500/20  text-amber-300  border-amber-500/30',   icon: <Clock         className="w-4 h-4 text-amber-400" /> },
};

// ── Prescribe Modal ───────────────────────────────────────────────────────────
function PrescribeModal({ patient, onClose, prescribedByLabel }: {
  patient: Patient;
  onClose: () => void;
  prescribedByLabel: string;
}) {
  const { dispatch, state } = useApp();
  const [catSearch, setCatSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [drugSearch, setDrugSearch] = useState('');
  const [selectedDrug, setSelectedDrug] = useState('');
  const [dosage, setDosage] = useState('');
  const [route, setRoute] = useState('');
  const [frequency, setFrequency] = useState('');
  const [schedTime, setSchedTime] = useState('08:00');
  const [isprn, setIsPrn] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const filteredCats = useMemo(() =>
    DRUG_CATALOG.filter(c => c.category.toLowerCase().includes(catSearch.toLowerCase())),
    [catSearch]);

  const catObj = DRUG_CATALOG.find(c => c.category === selectedCat);
  const filteredDrugs = useMemo(() =>
    catObj?.drugs.filter(d => d.name.toLowerCase().includes(drugSearch.toLowerCase())) ?? [],
    [catObj, drugSearch]);
  const drugObj = catObj?.drugs.find(d => d.name === selectedDrug);

  const handleSelectDrug = (name: string) => {
    const d = catObj?.drugs.find(x => x.name === name);
    setSelectedDrug(name);
    setDosage(d?.commonDosage ?? '');
    setRoute(d?.routes[0] ?? '');
    setFrequency(d?.frequencies[0] ?? '');
  };

  const handleSubmit = () => {
    if (!selectedDrug || !dosage || !route || !frequency) return;
    const med: Medication = {
      id: `MED-${Date.now()}`,
      name: selectedDrug,
      dosage,
      route,
      frequency,
      scheduledTime: isprn ? 'PRN' : schedTime,
      // Physician prescriptions go to pharmacy queue first ('ordered')
      status: isprn ? 'prn' : 'ordered',
      orderedBy: state.currentUser?.name ?? '',
      prescribedBy: state.currentUser?.name ?? '',
      orderedTime: new Date().toLocaleString(),
      notes: notes || undefined,
    };
    dispatch({ type: 'ADD_MEDICATION', patientId: patient.id, medication: med });
    
    // Create notification for pharmacists - only if ONLINE
    if (!isprn) {
      const notification = {
        id: `NOTIF-${Date.now()}`,
        type: 'medication-order' as const,
        title: 'New Medication Order',
        message: `${state.currentUser?.name} prescribed ${med.name} ${dosage} for ${patient.name}`,
        timestamp: Date.now(),
        read: false,
        priority: 'high' as const,
        relatedPatientId: patient.id,
        relatedOrderId: med.id,
        actionRequired: true,
        pending: !state.online, // Mark as pending if offline
      };
      
      dispatch({
        type: 'ADD_NOTIFICATION',
        notification,
      });
    }
    
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id ?? '',
        userName: state.currentUser?.name ?? '',
        action: 'MEDICATION_PRESCRIBED',
        resource: `${patient.id}/${med.name}`,
        timestamp: Date.now(),
        details: `${prescribedByLabel} prescribed ${med.name} ${dosage} ${route} ${frequency} for ${patient.name} — ${state.online ? 'sent to pharmacy' : 'queued (offline)'}`,
      },
    });
    
    // Show success toast notification
    toast.success('Medication Prescribed Successfully!', {
      description: state.online 
        ? `${med.name} ${dosage} has been sent to pharmacy for verification.`
        : `${med.name} ${dosage} saved. Will send to pharmacy when you're back online.`,
      duration: 4000,
    });
    
    setSubmitted(true);
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-gray-900 border border-purple-500/30 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 bg-gray-900 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl">
              <Plus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Prescribe Medication</h3>
              <p className="text-xs text-purple-300">Patient: {patient.name} · {patient.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-all">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {submitted ? (
          <div className="p-10 text-center">
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
            <p className="text-white font-semibold">Medication prescribed successfully!</p>
            <p className="text-purple-300 text-sm mt-1">All connected staff can now see this order.</p>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Step 1: Category */}
            <div>
              <label className="block text-xs font-semibold text-purple-300 uppercase tracking-widest mb-2">
                1 · Select Drug Category
              </label>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                <input value={catSearch} onChange={e => setCatSearch(e.target.value)} placeholder="Search categories…"
                  className="w-full pl-9 pr-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
                {filteredCats.map(c => (
                  <button key={c.category} onClick={() => { setSelectedCat(c.category); setSelectedDrug(''); setDrugSearch(''); }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-left transition-all ${selectedCat === c.category ? c.color + ' scale-105' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}`}>
                    {c.category}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Drug */}
            {selectedCat && (
              <div>
                <label className="block text-xs font-semibold text-purple-300 uppercase tracking-widest mb-2">
                  2 · Select Drug
                </label>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                  <input value={drugSearch} onChange={e => setDrugSearch(e.target.value)} placeholder="Search drugs…"
                    className="w-full pl-9 pr-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div className="grid gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {filteredDrugs.map(d => (
                    <button key={d.name} onClick={() => handleSelectDrug(d.name)}
                      className={`px-4 py-2.5 rounded-xl text-sm text-left border transition-all ${selectedDrug === d.name ? 'bg-purple-600 border-purple-400 text-white font-semibold' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}>
                      <span className="font-medium">{d.name}</span>
                      <span className="ml-2 text-xs opacity-60">{d.commonDosage}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Details */}
            {selectedDrug && (
              <div>
                <label className="block text-xs font-semibold text-purple-300 uppercase tracking-widest mb-2">
                  3 · Dosage Details
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-purple-400 mb-1 block">Dosage</label>
                    <input value={dosage} onChange={e => setDosage(e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 mb-1 block">Route</label>
                    <select value={route} onChange={e => setRoute(e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                      {(drugObj?.routes ?? ['Oral', 'IV', 'IM', 'SC', 'Sublingual', 'Topical', 'Inhaler']).map(r => (
                        <option key={r} value={r} className="bg-gray-900">{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 mb-1 block">Frequency</label>
                    <select value={frequency} onChange={e => setFrequency(e.target.value)}
                      className="w-full px-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500">
                      {(drugObj?.frequencies ?? ['OD', 'BID', 'TID', 'QID', 'PRN', 'Q4H', 'Q6H', 'Q8H']).map(f => (
                        <option key={f} value={f} className="bg-gray-900">{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 mb-1 block">Scheduled Time</label>
                    <input type="time" value={schedTime} onChange={e => setSchedTime(e.target.value)} disabled={isprn}
                      className="w-full px-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-40" />
                  </div>
                </div>
                <label className="flex items-center gap-2 mt-3 cursor-pointer">
                  <input type="checkbox" checked={isprn} onChange={e => setIsPrn(e.target.checked)} className="w-4 h-4 accent-purple-500" />
                  <span className="text-sm text-purple-200">PRN (give as needed)</span>
                </label>
                <div className="mt-3">
                  <label className="text-xs text-purple-400 mb-1 block">Notes / Instructions (optional)</label>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="e.g. Take with food, monitor BP…"
                    className="w-full px-3 py-2 bg-white/10 border border-purple-500/30 rounded-xl text-sm text-white placeholder-purple-300/40 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
                </div>
              </div>
            )}

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-all">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={!selectedDrug || !dosage || !route || !frequency}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-40 shadow-lg shadow-purple-500/30">
                Prescribe Medication
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function MedicationsView({ patient }: Props) {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState<'ordered' | 'active' | 'prn' | 'administered' | 'discontinued'>('active');
  const [showPrescribe, setShowPrescribe] = useState(false);
  const [discReason, setDiscReason] = useState('');
  const [confirmDisc, setConfirmDisc] = useState<string | null>(null);

  const role = state.currentUser?.roleCode ?? '';
  const canPrescribe   = role === '02'; // Physician
  const canAdminister  = role === '03' || role === '02'; // Nurse or Physician
  const canDiscontinue = role === '02'; // Physician only
  const canVerify      = role === '04'; // Pharmacist only
  const isPatient      = role === '00';
  const isNurse        = role === '03';

  // Pharmacist dispense form state
  const [showDispenseForm, setShowDispenseForm] = useState(false);
  const [dispenseMedId,    setDispenseMedId]    = useState<string | null>(null);
  const [dispenseData, setDispenseData] = useState({
    dispensedTo: '',
    lotNumber: '',
    dispenseNotes: '',
    dispenseTime: new Date().toLocaleString(),
  });
  const [dispensing, setDispensing] = useState(false);

  const byTab: Record<string, Medication[]> = {
    // Pharmacist queue: 'ordered' = awaiting pharmacy review
    ordered:      patient.medications.filter(m => m.status === 'ordered'),
    // Ready for nurse: 'verified' by pharmacist
    active:       patient.medications.filter(m => ['verified','scheduled','overdue','pending'].includes(m.status)),
    prn:          patient.medications.filter(m => m.status === 'prn'),
    administered: patient.medications.filter(m => m.status === 'administered'),
    discontinued: patient.medications.filter(m => m.status === 'discontinued'),
  };

  // New physician orders that the nurse has not yet administered
  const newOrdersForNurse = patient.medications.filter(m => m.status === 'ordered');

  // Role-specific tabs
  const tabs = (
    canVerify ? [
      { key: 'ordered',      label: '🔴 Awaiting Pharmacy', count: byTab.ordered.length },
      { key: 'active',       label: 'Verified / Ready',  count: byTab.active.length },
      { key: 'administered', label: 'Administered',       count: byTab.administered.length },
      { key: 'discontinued', label: 'Discontinued',       count: byTab.discontinued.length },
    ] : [
      { key: 'active',       label: 'Active',        count: byTab.active.length },
      { key: 'prn',          label: 'PRN',            count: byTab.prn.length },
      { key: 'administered', label: 'Given',          count: byTab.administered.length },
      { key: 'discontinued', label: 'Discontinued',   count: byTab.discontinued.length },
    ]
  ) as const;

  const handleAdminister = (medId: string) => {
    dispatch({ type: 'ADMINISTER_MEDICATION', patientId: patient.id, medicationId: medId });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: { id: `LOG-${Date.now()}`, userId: state.currentUser?.id ?? '', userName: state.currentUser?.name ?? '',
        action: 'MEDICATION_ADMINISTERED', resource: `${patient.id}/${medId}`, timestamp: Date.now(),
        details: `${state.currentUser?.name} administered medication to ${patient.name}` },
    });
  };

  const handleVerify = (medId: string) => {
    // Open the full dispense form instead of instant verify
    setDispenseMedId(medId);
    setDispenseData({ dispensedTo: '', lotNumber: '', dispenseNotes: '', dispenseTime: new Date().toLocaleString() });
    setShowDispenseForm(true);
  };

  const handleDispenseSubmit = async () => {
    if (!dispenseMedId) return;
    setDispensing(true);
    await new Promise(r => setTimeout(r, 600));
    const med = patient.medications.find(m => m.id === dispenseMedId);
    dispatch({ type: 'VERIFY_MEDICATION', patientId: patient.id, medicationId: dispenseMedId });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id ?? '',
        userName: state.currentUser?.name ?? '',
        action: 'MEDICATION_VERIFIED_DISPENSED',
        resource: `${patient.id}/${dispenseMedId}`,
        timestamp: Date.now(),
        details: [
          `Pharmacist ${state.currentUser?.name} dispensed ${med?.name ?? dispenseMedId}`,
          `Patient: ${patient.name} (${patient.id})`,
          `Ordered by: ${med?.orderedBy || 'Physician'}`,
          `Dispensed to: ${dispenseData.dispensedTo || 'Nurse station'}`,
          `Lot: ${dispenseData.lotNumber || 'N/A'}`,
          `Time: ${dispenseData.dispenseTime}`,
          dispenseData.dispenseNotes ? `Notes: ${dispenseData.dispenseNotes}` : '',
        ].filter(Boolean).join(' | '),
      },
    });
    setDispensing(false);
    setShowDispenseForm(false);
    setDispenseMedId(null);
  };

  const handleDiscontinue = (medId: string) => {
    dispatch({ type: 'DISCONTINUE_MEDICATION', patientId: patient.id, medicationId: medId, reason: discReason });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: { id: `LOG-${Date.now()}`, userId: state.currentUser?.id ?? '', userName: state.currentUser?.name ?? '',
        action: 'MEDICATION_DISCONTINUED', resource: `${patient.id}/${medId}`, timestamp: Date.now(),
        details: `Discontinued: ${discReason || 'No reason given'}` },
    });
    setConfirmDisc(null);
    setDiscReason('');
  };

  const meds = byTab[activeTab] ?? [];

  return (
    <div className="space-y-4">
      {showPrescribe && canPrescribe && <PrescribeModal patient={patient} onClose={() => setShowPrescribe(false)} prescribedByLabel="Physician" />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-lg opacity-60 animate-pulse" />
            <div className="relative p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-xl">
              <Pill className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Medication Management</h2>
            <p className="text-xs text-purple-300">{patient.name} · {patient.medications.length} total orders</p>
          </div>
        </div>
        {canPrescribe && (
          <button onClick={() => setShowPrescribe(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl text-sm font-semibold transition-all shadow-lg hover:scale-105 shadow-purple-500/30">
            <Plus className="w-4 h-4" />
            Prescribe Medication
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { status: 'administered', label: 'Administered', color: 'text-green-300 bg-green-500/10 border-green-500/30' },
          { status: 'scheduled',    label: 'Scheduled',    color: 'text-blue-300 bg-blue-500/10 border-blue-500/30' },
          { status: 'overdue',      label: 'Overdue',      color: 'text-red-300 bg-red-500/10 border-red-500/30' },
          { status: 'prn',          label: 'PRN',          color: 'text-purple-300 bg-purple-500/10 border-purple-500/30' },
        ].map(({ status, label, color }) => (
          <div key={status} className={`rounded-xl border p-4 ${color}`}>
            <div className="flex items-center justify-between mb-1">
              {STATUS_STYLES[status as Medication['status']]?.icon}
              <span className="text-2xl font-bold">{patient.medications.filter(m => m.status === status).length}</span>
            </div>
            <p className="text-xs font-medium opacity-80">{label}</p>
          </div>
        ))}
      </div>

      {/* Role Banner */}
      <div className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${
        canPrescribe ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' :
        canVerify    ? 'bg-amber-500/10  border-amber-500/30  text-amber-300' :
        canAdminister ? 'bg-green-500/10 border-green-500/30 text-green-300' :
        isPatient ? 'bg-sky-500/10 border-sky-500/30 text-sky-300' :
        'bg-white/5 border-white/10 text-gray-400'
      }`}>
        <FlaskConical className="w-4 h-4" />
        {role === '02' && 'Physician — you can prescribe, administer, and discontinue medications.'}
        {role === '04' && 'Pharmacist — you can verify and dispense medication orders for this patient.'}
        {role === '03' && 'Nurse — you can administer scheduled medications for this patient.'}
        {role === '00' && 'Patient — your current medication schedule (read-only).'}
        {role === '01' && 'Administrator — read-only medication record.'}
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-1.5">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                : 'text-purple-300 hover:bg-white/10 hover:text-white'
            }`}>
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Medication List */}
      <div className="space-y-3">
        {meds.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-10 text-center">
            <Pill className="w-10 h-10 text-purple-400/40 mx-auto mb-3" />
            <p className="text-purple-300 text-sm">No medications in this category.</p>
            {canPrescribe && <p className="text-purple-400/60 text-xs mt-1">Use "Prescribe Medication" above to add one.</p>}
          </div>
        ) : (
          meds.map(med => {
            const st = STATUS_STYLES[med.status];
            return (
              <div key={med.id} className={`bg-white/5 backdrop-blur-xl border rounded-2xl p-4 transition-all hover:bg-white/10 ${med.status === 'overdue' ? 'border-red-500/40 shadow-red-500/10' : 'border-white/10'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Icon */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
                      {med.route === 'IV' || med.route === 'IM' || med.route === 'SC'
                        ? <Syringe className="w-5 h-5 text-purple-400" />
                        : <Pill className="w-5 h-5 text-purple-400" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-white">{med.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${st.badge}`}>
                          {med.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1 text-xs text-purple-300">
                        <span className="font-bold text-white">{med.dosage}</span>
                        <span>{med.route}</span>
                        <span>{med.frequency}</span>
                        {med.scheduledTime && med.status !== 'prn' && <span>@ {med.scheduledTime}</span>}
                      </div>
                      {med.orderedBy && (
                        <p className="text-[11px] text-sky-400 mt-1">
                          📋 Prescribed by <span className="text-sky-200 font-semibold">{med.orderedBy || med.prescribedBy}</span>
                          {med.orderedTime && <> · {med.orderedTime}</>}
                        </p>
                      )}
                      {med.verifiedBy && (
                        <p className="text-[11px] text-teal-400 mt-0.5">
                          ✓ Verified by <span className="text-teal-300 font-semibold">{med.verifiedBy}</span>
                          {med.verifiedTime && <> at {med.verifiedTime}</>}
                        </p>
                      )}
                      {med.administeredBy && (
                        <p className="text-[11px] text-green-400 mt-0.5">
                          💉 Administered by <span className="text-green-300 font-semibold">{med.administeredBy}</span> at {med.administeredTime}
                        </p>
                      )}
                      {med.notes && <p className="text-[11px] text-purple-400/70 mt-1 italic">{med.notes}</p>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    {/* Administer button — Nurse or Physician, only on verified or scheduled meds */}
                    {canAdminister && (med.status === 'verified' || med.status === 'scheduled' || med.status === 'overdue' || med.status === 'prn') && (
                      <button onClick={() => handleAdminister(med.id)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all ${
                          med.status === 'overdue' ? 'bg-red-600 hover:bg-red-700 animate-pulse' :
                          med.status === 'prn' ? 'bg-purple-600 hover:bg-purple-700' :
                          med.status === 'verified' ? 'bg-teal-600 hover:bg-teal-700' :
                          'bg-green-600 hover:bg-green-700'}`}>
                        <Package className="w-3 h-3" />
                        {med.status === 'overdue' ? 'Urgent' : med.status === 'prn' ? 'Give' : 'Administer'}
                      </button>
                    )}
                    {/* Verify & Dispense — Pharmacist only, on 'ordered' medications */}
                    {canVerify && med.status === 'ordered' && (
                      <button onClick={() => handleVerify(med.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 transition-all shadow-lg shadow-amber-500/20">
                        <Package className="w-3 h-3" />
                        Verify & Dispense
                      </button>
                    )}
                    {/* Discontinue — Physician only */}
                    {canDiscontinue && med.status !== 'discontinued' && med.status !== 'administered' && (
                      confirmDisc === med.id ? (
                        <div className="space-y-1">
                          <input value={discReason} onChange={e => setDiscReason(e.target.value)} placeholder="Reason (optional)"
                            className="w-32 px-2 py-1 bg-white/10 border border-red-500/30 rounded-lg text-[11px] text-white placeholder-red-300/50 focus:outline-none" />
                          <div className="flex gap-1">
                            <button onClick={() => handleDiscontinue(med.id)} className="flex-1 px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[11px] font-semibold">Confirm</button>
                            <button onClick={() => setConfirmDisc(null)} className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[11px]">✕</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDisc(med.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 rounded-lg text-xs font-semibold transition-all">
                          <XCircle className="w-3 h-3" />
                          Stop
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Nurse: New Physician Orders notification banner */}
      {isNurse && newOrdersForNurse.length > 0 && (
        <div className="bg-sky-500/10 border border-sky-500/30 rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-sky-500/20 flex items-center gap-2">
            <Bell className="w-4 h-4 text-sky-400 animate-pulse" />
            <span className="text-sm font-bold text-white">New Physician Orders</span>
            <span className="ml-1 px-2 py-0.5 bg-sky-500/20 text-sky-300 rounded-full text-[10px] font-bold border border-sky-500/30">
              {newOrdersForNurse.length}
            </span>
            <span className="ml-auto text-[10px] text-sky-400/70">Pending pharmacy verification — notify pharmacy if urgent</span>
          </div>
          <div className="divide-y divide-sky-500/10">
            {newOrdersForNurse.map(med => (
              <div key={med.id} className="px-5 py-3 flex items-start gap-3">
                <div className="p-1.5 bg-sky-500/15 rounded-lg flex-shrink-0">
                  <ClipboardCheck className="w-4 h-4 text-sky-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">{med.name}</span>
                    <span className="text-xs text-sky-300 font-semibold">{med.dosage}</span>
                    <span className="text-xs text-gray-400">{med.route} · {med.frequency}</span>
                    {med.scheduledTime && med.status !== 'prn' && (
                      <span className="text-xs text-amber-300">@ {med.scheduledTime}</span>
                    )}
                  </div>
                  <p className="text-[11px] text-sky-400 mt-0.5">
                    📋 Ordered by <span className="text-sky-200 font-semibold">{med.orderedBy}</span>
                    {med.orderedTime && <> · {med.orderedTime}</>}
                  </p>
                  {med.notes && <p className="text-[11px] text-purple-400/70 italic mt-0.5">{med.notes}</p>}
                </div>
                <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-full text-[10px] font-bold flex-shrink-0">
                  ORDERED
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pharmacist: Full dispense form modal */}
      {showDispenseForm && dispenseMedId && (() => {
        const med = patient.medications.find(m => m.id === dispenseMedId);
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="w-full max-w-lg bg-gradient-to-br from-gray-900 via-amber-950/10 to-gray-900 border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-500/10 overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-amber-500 to-orange-500" />
              <div className="px-6 pt-5 pb-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/15 rounded-xl border border-amber-500/30">
                    <Package className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-white font-bold">Verify & Dispense</h2>
                    <p className="text-amber-400 text-xs">Medication Release — Audit Record</p>
                  </div>
                </div>
                <button onClick={() => setShowDispenseForm(false)} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="px-6 py-5 space-y-4">
                {/* Auto-filled info */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Patient</p>
                    <p className="text-sm font-semibold text-white">{patient.name}</p>
                    <p className="text-xs text-gray-400">{patient.id} · {patient.unit}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Medication</p>
                    <p className="text-sm font-semibold text-white">{med?.name}</p>
                    <p className="text-xs text-gray-400">{med?.dosage} · {med?.route} · {med?.frequency}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Ordering Physician</p>
                    <p className="text-sm font-semibold text-white">{med?.orderedBy || 'Physician'}</p>
                    <p className="text-xs text-gray-400">{med?.orderedTime || 'N/A'}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Pharmacist</p>
                    <p className="text-sm font-semibold text-white">{state.currentUser?.name}</p>
                    <p className="text-xs text-gray-400">{new Date().toLocaleString()}</p>
                  </div>
                </div>

                {/* Fields to fill */}
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1.5">
                    Dispensed To (Nurse / Station)
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
                    <input
                      type="text"
                      value={dispenseData.dispensedTo}
                      onChange={e => setDispenseData(d => ({ ...d, dispensedTo: e.target.value }))}
                      placeholder="e.g. Nurse Maria Santos / ICU Station 3"
                      className="w-full pl-9 pr-3 py-2.5 bg-white/10 border border-amber-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-amber-300 mb-1.5">Lot / Batch Number</label>
                    <input
                      type="text"
                      value={dispenseData.lotNumber}
                      onChange={e => setDispenseData(d => ({ ...d, lotNumber: e.target.value }))}
                      placeholder="e.g. LOT-2024-8821"
                      className="w-full px-3 py-2.5 bg-white/10 border border-amber-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-amber-300 mb-1.5">Date & Time Dispensed</label>
                    <input
                      type="text"
                      value={dispenseData.dispenseTime}
                      onChange={e => setDispenseData(d => ({ ...d, dispenseTime: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-white/10 border border-amber-500/30 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1.5">Pharmacist Notes (optional)</label>
                  <textarea
                    value={dispenseData.dispenseNotes}
                    onChange={e => setDispenseData(d => ({ ...d, dispenseNotes: e.target.value }))}
                    rows={2}
                    placeholder="e.g. Counseled on side effects, generic substitution approved..."
                    className="w-full px-3 py-2.5 bg-white/10 border border-amber-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDispenseForm(false)}
                    disabled={dispensing}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDispenseSubmit}
                    disabled={dispensing}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/30 disabled:opacity-60"
                  >
                    {dispensing ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Dispensing...</>
                    ) : (
                      <><Package className="w-4 h-4" /> Confirm Release</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

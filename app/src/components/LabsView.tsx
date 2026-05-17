import { useState } from 'react';
import {
  FlaskConical,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Plus,
  X,
  Loader2,
} from 'lucide-react';
import type { Patient } from '@/types';
import { useApp } from '@/context/AppContext';

interface LabsViewProps {
  patient: Patient;
}

const LAB_TYPES = [
  'Complete Blood Count (CBC)',
  'Basic Metabolic Panel (BMP)',
  'Comprehensive Metabolic Panel (CMP)',
  'Lipid Panel',
  'Liver Function Tests (LFT)',
  'Thyroid Function Tests (TFT)',
  'Urinalysis (UA)',
  'Arterial Blood Gas (ABG)',
  'Blood Culture',
  'Coagulation Panel (PT/INR)',
  'Cardiac Enzymes (Troponin)',
  'HbA1c',
  'Blood Glucose (Random)',
  'Electrolytes Panel',
  'C-Reactive Protein (CRP)',
  'Procalcitonin',
  'D-Dimer',
  'Renal Function Tests',
];

export default function LabsView({ patient }: LabsViewProps) {
  const { state, dispatch } = useApp();
  const [expandedLab, setExpandedLab] = useState<string | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderForm, setOrderForm] = useState({
    type: '',
    priority: 'routine' as 'routine' | 'urgent' | 'stat',
    notes: '',
  });

  const role = state.currentUser?.roleCode ?? '';
  const canOrderLab = role === '02'; // Only Physicians

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.type) return;

    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800)); // Simulate async

    const now = new Date();
    const newLab = {
      id: `LAB-${Date.now()}`,
      type: orderForm.type,
      status: 'ordered' as const,
      orderedDate: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      orderedBy: state.currentUser?.name ?? 'Physician',
      priority: orderForm.priority,
      notes: orderForm.notes || undefined,
      tests: [],
    };

    dispatch({
      type: 'UPDATE_PATIENT',
      patientId: patient.id,
      updates: { labs: [...patient.labs, newLab] },
    });

    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id ?? 'SYSTEM',
        userName: state.currentUser?.name ?? 'System',
        action: 'LAB_ORDERED',
        resource: patient.id,
        timestamp: Date.now(),
        details: `${orderForm.priority.toUpperCase()} lab ordered: ${orderForm.type} for ${patient.name}`,
      },
    });

    setSubmitting(false);
    setShowOrderModal(false);
    setOrderForm({ type: '', priority: 'routine', notes: '' });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'final':     return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'pending':   return <Clock className="w-4 h-4 text-amber-400" />;
      case 'ordered':   return <Clock className="w-4 h-4 text-blue-400" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-400" />;
      default:          return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'final':     return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'pending':   return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'ordered':   return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'cancelled': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:          return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getFlagColor = (flag: string) => {
    switch (flag) {
      case 'normal':   return 'text-green-400';
      case 'low':
      case 'high':     return 'text-orange-400';
      case 'critical': return 'text-red-400 font-bold';
      default:         return 'text-gray-400';
    }
  };

  const getFlagBadge = (flag: string) => {
    switch (flag) {
      case 'normal':   return 'bg-green-500/15 text-green-300';
      case 'low':
      case 'high':     return 'bg-orange-500/15 text-orange-300';
      case 'critical': return 'bg-red-500/15 text-red-300';
      default:         return 'bg-gray-500/15 text-gray-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* Role Banner + Order Button */}
      <div className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${
        canOrderLab   ? 'bg-violet-500/10 border-violet-500/30 text-violet-300' :
        role === '03' ? 'bg-green-500/10  border-green-500/30  text-green-300'  :
                        'bg-white/5       border-white/10       text-gray-400'
      }`}>
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4" />
          {role === '02' && 'Physician — you can view results and order new lab tests.'}
          {role === '03' && 'Nurse — lab results shown for clinical reference.'}
          {role === '04' && 'Pharmacist — lab results shown for medication review.'}
          {role === '01' && 'Administrator — read-only lab records.'}
        </div>
        {canOrderLab && (
          <button
            onClick={() => setShowOrderModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold transition-all shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            Order Lab Test
          </button>
        )}
      </div>

      {/* Lab Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {['final', 'pending', 'ordered', 'cancelled'].map((status) => {
          const count = patient.labs.filter((l) => l.status === status).length;
          return (
            <div key={status} className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between mb-2">
                {getStatusIcon(status)}
                <span className="text-2xl font-bold text-white">{count}</span>
              </div>
              <p className="text-xs text-gray-400 capitalize">{status} Results</p>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {patient.labs.length === 0 && (
        <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-12 text-center">
          <FlaskConical className="w-10 h-10 text-violet-400/30 mx-auto mb-3" />
          <p className="text-white font-semibold mb-1">No Lab Tests Ordered</p>
          <p className="text-gray-400 text-sm mb-4">No lab results for this patient yet.</p>
          {canOrderLab && (
            <button
              onClick={() => setShowOrderModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-sm font-medium transition-all"
            >
              <Plus className="w-4 h-4" />
              Order First Lab Test
            </button>
          )}
        </div>
      )}

      {/* Lab Results List */}
      <div className="space-y-3">
        {patient.labs.map((lab) => {
          const isExpanded = expandedLab === lab.id;
          const hasCritical = lab.tests.some((t) => t.flag === 'critical');

          return (
            <div
              key={lab.id}
              className={`bg-white/5 backdrop-blur-xl rounded-xl border ${hasCritical ? 'border-red-500/40' : 'border-white/10'} overflow-hidden transition-all`}
            >
              <button
                onClick={() => setExpandedLab(isExpanded ? null : lab.id)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FlaskConical className="w-5 h-5 text-violet-400" />
                  <div className="text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-white">{lab.type}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getStatusBadge(lab.status)}`}>
                        {lab.status}
                      </span>
                      {(lab as any).priority === 'stat' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">STAT</span>
                      )}
                      {(lab as any).priority === 'urgent' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">URGENT</span>
                      )}
                      {hasCritical && <AlertTriangle className="w-3.5 h-3.5 text-red-400" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Ordered: {lab.orderedDate} · by {lab.orderedBy}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {lab.resultDate && (
                    <span className="text-xs text-gray-400 hidden sm:block">Result: {lab.resultDate}</span>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-white/10">
                  {lab.tests.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-white/5">
                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Test</th>
                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Result</th>
                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Unit</th>
                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Reference Range</th>
                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Flag</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {lab.tests.map((test, idx) => (
                            <tr key={idx} className="hover:bg-white/5">
                              <td className="px-4 py-2.5 text-xs font-medium text-white">{test.name}</td>
                              <td className={`px-4 py-2.5 text-xs font-semibold ${getFlagColor(test.flag)}`}>{test.value}</td>
                              <td className="px-4 py-2.5 text-xs text-gray-400">{test.unit}</td>
                              <td className="px-4 py-2.5 text-xs text-gray-500">{test.referenceRange}</td>
                              <td className="px-4 py-2.5">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${getFlagBadge(test.flag)}`}>
                                  {test.flag.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="px-4 py-5">
                      {lab.notes ? (
                        <div className="flex items-start gap-2">
                          <FileText className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-gray-300">{lab.notes}</p>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic">Awaiting results — test has been ordered.</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Order Lab Test Modal ─────────────────────────────────────────────── */}
      {showOrderModal && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowOrderModal(false)} />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-violet-500/30 rounded-2xl shadow-2xl shadow-violet-500/10 w-full max-w-md">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-violet-500/20 rounded-lg">
                    <FlaskConical className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Order Lab Test</h3>
                    <p className="text-xs text-gray-400">{patient.name} · {patient.id}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleOrderSubmit} className="p-6 space-y-4">
                {/* Lab Type */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Lab Test Type <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={orderForm.type}
                    onChange={e => setOrderForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    required
                  >
                    <option value="" className="bg-gray-900">— Select lab test —</option>
                    {LAB_TYPES.map(lt => (
                      <option key={lt} value={lt} className="bg-gray-900">{lt}</option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Priority</label>
                  <div className="flex gap-2">
                    {(['routine', 'urgent', 'stat'] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setOrderForm(f => ({ ...f, priority: p }))}
                        className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all capitalize ${
                          orderForm.priority === p
                            ? p === 'stat'    ? 'bg-red-500/30 text-red-300 border-red-500/50'
                              : p === 'urgent' ? 'bg-orange-500/30 text-orange-300 border-orange-500/50'
                              :                  'bg-violet-500/30 text-violet-300 border-violet-500/50'
                            : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clinical Indication / Notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">Clinical Indication / Notes</label>
                  <textarea
                    value={orderForm.notes}
                    onChange={e => setOrderForm(f => ({ ...f, notes: e.target.value }))}
                    rows={3}
                    placeholder="e.g. Monitor renal function post-contrast, rule out infection..."
                    className="w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                  />
                </div>

                {/* Ordering physician */}
                <div className="px-3 py-2 bg-white/5 rounded-lg border border-white/10 flex items-center gap-2">
                  <span className="text-xs text-gray-400">Ordered by:</span>
                  <span className="text-xs font-semibold text-white">{state.currentUser?.name}</span>
                  <span className="ml-auto text-xs text-gray-500">{new Date().toLocaleDateString()}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
                    className="flex-1 py-2.5 border border-white/20 text-gray-300 hover:bg-white/10 rounded-lg text-sm font-medium transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!orderForm.type || submitting}
                    className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <><Loader2 className="w-4 h-4 animate-spin" />Ordering...</>
                    ) : (
                      <><Plus className="w-4 h-4" />Place Order</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

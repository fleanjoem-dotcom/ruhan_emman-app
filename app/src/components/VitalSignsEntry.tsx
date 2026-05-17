import { useState } from 'react';
import { X, Save, Activity, AlertTriangle, Heart, Thermometer, Wind, Droplets } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function VitalSignsEntry() {
  const { state, dispatch } = useApp();
  const patient = state.patients.find((p) => p.id === state.selectedPatientId);

  const [vitals, setVitals] = useState({
    temperature: '',
    heartRate: '',
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    spO2: '',
    pain: '',
    respiration: '',
  });
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);

  if (!patient) return null;

  const validateVitals = () => {
    const newAlerts: string[] = [];
    const temp  = parseFloat(vitals.temperature);
    const hr    = parseInt(vitals.heartRate);
    const bpSys = parseInt(vitals.bloodPressureSystolic);
    const spo2  = parseInt(vitals.spO2);
    const resp  = parseInt(vitals.respiration);

    if (temp  >  38.0) newAlerts.push(`Fever alert: Temperature ${temp}°C`);
    if (temp  <  35.5) newAlerts.push(`Hypothermia alert: Temperature ${temp}°C`);
    if (hr    >  120)  newAlerts.push(`Tachycardia alert: HR ${hr} bpm`);
    if (hr    <  50)   newAlerts.push(`Bradycardia alert: HR ${hr} bpm`);
    if (bpSys >  160)  newAlerts.push(`Hypertension alert: BP ${bpSys} mmHg`);
    if (bpSys <  90)   newAlerts.push(`Hypotension alert: BP ${bpSys} mmHg`);
    if (spo2  <  92)   newAlerts.push(`Hypoxemia alert: SpO2 ${spo2}%`);
    if (resp  >  24)   newAlerts.push(`Tachypnea alert: Resp ${resp}/min`);
    if (resp  <  10)   newAlerts.push(`Bradypnea alert: Resp ${resp}/min`);

    setAlerts(newAlerts);
    return newAlerts;
  };

  const handleChange = (field: string, value: string) => {
    setVitals((prev) => ({ ...prev, [field]: value }));
    setAlerts([]);
  };

  const handleSave = async () => {
    if (!vitals.temperature || !vitals.heartRate) return;

    setSaving(true);
    const newAlerts = validateVitals();

    await new Promise((resolve) => setTimeout(resolve, 500));

    const now = new Date();
    const newVitals = {
      id: `V-${patient.id}-${Date.now()}`,
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      timestamp: now.getTime(),
      temperature:            parseFloat(vitals.temperature),
      heartRate:              parseInt(vitals.heartRate),
      bloodPressureSystolic:  parseInt(vitals.bloodPressureSystolic) || 120,
      bloodPressureDiastolic: parseInt(vitals.bloodPressureDiastolic) || 80,
      spO2:                   parseInt(vitals.spO2) || 98,
      pain:                   parseInt(vitals.pain) || 0,
      respiration:            parseInt(vitals.respiration) || 16,
      recordedBy: state.currentUser?.name || 'Unknown',
    };

    dispatch({ type: 'ADD_VITALS', patientId: patient.id, vitals: newVitals });

    // Send notification to patient about vitals update
    dispatch({
      type: 'ADD_NOTIFICATION',
      notification: {
        id: `NOTIF-${Date.now()}`,
        type: 'vitals-update',
        title: 'Vital Signs Recorded',
        message: `${state.currentUser?.name} recorded your vital signs: Temp ${newVitals.temperature}°C, HR ${newVitals.heartRate} bpm, BP ${newVitals.bloodPressureSystolic}/${newVitals.bloodPressureDiastolic}`,
        timestamp: Date.now(),
        read: false,
        priority: 'medium',
        relatedPatientId: patient.id,
        updatedBy: state.currentUser?.name,
        pending: !state.online,
      },
    });

    // Create alerts for abnormal values
    if (newVitals.temperature > 38.0) {
      dispatch({
        type: 'ADD_ALERT',
        alert: {
          id: `A-${Date.now()}-T`,
          patientId: patient.id,
          patientName: patient.name,
          type: 'Fever',
          message: `Temperature elevated at ${newVitals.temperature}°C`,
          level: newVitals.temperature > 39.0 ? 'critical' : 'moderate',
          timestamp: Date.now(),
          acknowledged: false,
          resolved: false,
          vitalParam: 'temperature',
          value: `${newVitals.temperature}`,
        },
      });
    }
    if (newVitals.heartRate > 120) {
      dispatch({
        type: 'ADD_ALERT',
        alert: {
          id: `A-${Date.now()}-HR`,
          patientId: patient.id,
          patientName: patient.name,
          type: 'Tachycardia',
          message: `Heart rate elevated at ${newVitals.heartRate} bpm`,
          level: 'high',
          timestamp: Date.now(),
          acknowledged: false,
          resolved: false,
          vitalParam: 'heartRate',
          value: `${newVitals.heartRate}`,
        },
      });
    }
    if (newVitals.bloodPressureSystolic > 160) {
      dispatch({
        type: 'ADD_ALERT',
        alert: {
          id: `A-${Date.now()}-BP`,
          patientId: patient.id,
          patientName: patient.name,
          type: 'Hypertension',
          message: `Blood pressure ${newVitals.bloodPressureSystolic}/${newVitals.bloodPressureDiastolic} mmHg`,
          level: 'critical',
          timestamp: Date.now(),
          acknowledged: false,
          resolved: false,
          vitalParam: 'bloodPressure',
          value: `${newVitals.bloodPressureSystolic}/${newVitals.bloodPressureDiastolic}`,
        },
      });
    }
    if (newVitals.spO2 < 92) {
      dispatch({
        type: 'ADD_ALERT',
        alert: {
          id: `A-${Date.now()}-SPO2`,
          patientId: patient.id,
          patientName: patient.name,
          type: 'Hypoxemia',
          message: `SpO2 critically low at ${newVitals.spO2}%`,
          level: 'critical',
          timestamp: Date.now(),
          acknowledged: false,
          resolved: false,
          vitalParam: 'spO2',
          value: `${newVitals.spO2}%`,
        },
      });
    }

    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || '',
        userName: state.currentUser?.name || '',
        action: 'VITALS_RECORDED',
        resource: patient.id,
        timestamp: Date.now(),
        details: `Temp ${newVitals.temperature}°C, HR ${newVitals.heartRate}, BP ${newVitals.bloodPressureSystolic}/${newVitals.bloodPressureDiastolic}, SpO2 ${newVitals.spO2}%`,
      },
    });

    setSaving(false);
    if (newAlerts.length === 0) {
      dispatch({ type: 'TOGGLE_VITAL_ENTRY' });
    }
  };

  const inputClass = 'w-full px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all';
  const labelClass = 'block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
      />

      {/* Side Panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900/95 backdrop-blur-xl border-b border-white/10 px-5 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-lg opacity-60 animate-pulse" />
              <div className="relative p-2 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-xl">
                <Activity className="w-4 h-4 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Record Vital Signs</h2>
              <p className="text-[10px] text-purple-300">Signed by: {state.currentUser?.name}</p>
            </div>
          </div>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Patient Info */}
          <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-3">
            <p className="text-sm font-semibold text-white">{patient.name}</p>
            <p className="text-xs text-purple-300 mt-0.5">
              {patient.bed} · {patient.id} · {patient.diagnosis}
            </p>
          </div>

          {/* Abnormal Alerts Preview */}
          {alerts.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
                <span className="text-sm font-bold text-red-300">Clinical Alerts Detected</span>
              </div>
              <div className="space-y-1">
                {alerts.map((alert, idx) => (
                  <p key={idx} className="text-xs text-red-300 flex items-center gap-1.5">
                    <span className="w-1 h-1 bg-red-400 rounded-full flex-shrink-0" />
                    {alert}
                  </p>
                ))}
              </div>
              <p className="text-[11px] text-red-400/70 pt-1 border-t border-red-500/20">
                Alerts will be automatically created. Click Save again to confirm.
              </p>
            </div>
          )}

          {/* Form Grid */}
          <div className="space-y-4">
            {/* Temperature + Heart Rate */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>
                  <Thermometer className="inline w-3 h-3 mr-1" />
                  Temperature (°C) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number" step="0.1"
                  value={vitals.temperature}
                  onChange={(e) => handleChange('temperature', e.target.value)}
                  placeholder="36.8"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  <Heart className="inline w-3 h-3 mr-1" />
                  Heart Rate (bpm) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  value={vitals.heartRate}
                  onChange={(e) => handleChange('heartRate', e.target.value)}
                  placeholder="72"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Blood Pressure */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>BP Systolic (mmHg)</label>
                <input
                  type="number"
                  value={vitals.bloodPressureSystolic}
                  onChange={(e) => handleChange('bloodPressureSystolic', e.target.value)}
                  placeholder="120"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>BP Diastolic (mmHg)</label>
                <input
                  type="number"
                  value={vitals.bloodPressureDiastolic}
                  onChange={(e) => handleChange('bloodPressureDiastolic', e.target.value)}
                  placeholder="80"
                  className={inputClass}
                />
              </div>
            </div>

            {/* SpO2 + Pain + Respiration */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>
                  <Droplets className="inline w-3 h-3 mr-1" />
                  SpO2 (%)
                </label>
                <input
                  type="number"
                  value={vitals.spO2}
                  onChange={(e) => handleChange('spO2', e.target.value)}
                  placeholder="98"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Pain (0-10)</label>
                <input
                  type="number" min="0" max="10"
                  value={vitals.pain}
                  onChange={(e) => handleChange('pain', e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  <Wind className="inline w-3 h-3 mr-1" />
                  Resp (/min)
                </label>
                <input
                  type="number"
                  value={vitals.respiration}
                  onChange={(e) => handleChange('respiration', e.target.value)}
                  placeholder="16"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Reference Ranges */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Normal Reference Ranges
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-gray-500">
              <span>🌡️ Temp: 36.1–37.5°C</span>
              <span>❤️ HR: 60–100 bpm</span>
              <span>🩸 BP: 90–140 / 60–90</span>
              <span>💧 SpO2: ≥ 95%</span>
              <span>🌬️ Resp: 12–20/min</span>
              <span>😣 Pain: 0–3 acceptable</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
              className="flex-1 px-4 py-2.5 border border-white/20 text-gray-300 hover:bg-white/10 rounded-xl text-sm font-medium transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!vitals.temperature || !vitals.heartRate || saving || !state.online}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-40 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-purple-500/30"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save & Check
                </>
              )}
            </button>
          </div>

          {!state.online && (
            <p className="text-xs text-center text-amber-400">
              ⚠️ You are offline. Go online to save vitals.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

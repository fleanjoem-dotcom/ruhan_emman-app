import { useState } from 'react';
import {
  Plus,
  TrendingUp,
  Thermometer,
  Heart,
  Wind,
  Activity,
  Droplets,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import ChartComponent from './ChartComponent';
import LiveWaveform from './LiveWaveform';
import type { Patient } from '@/types';

interface VitalsViewProps {
  patient: Patient;
}

export default function VitalsView({ patient }: VitalsViewProps) {
  const { state, dispatch } = useApp();
  const [chartMetric, setChartMetric] = useState<'temperature' | 'heartRate' | 'bloodPressure' | 'spO2' | 'respiration'>('temperature');
  const [timeRange, setTimeRange] = useState<'3H' | '6H' | '12H'>('6H');

  const role = state.currentUser?.roleCode ?? '';
  // Only Physicians (02) and Nurses (03) can record vitals
  const canRecordVitals = role === '02' || role === '03';

  // Guard against empty vitals array — don't crash!
  const latestVitals = patient.vitals.length > 0 ? patient.vitals[patient.vitals.length - 1] : null;

  if (!latestVitals) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold flex items-center gap-2 bg-sky-500/10 border-sky-500/30 text-sky-300">
          <Activity className="w-4 h-4" />
          {role === '00' ? 'Patient — your vitals will appear here once recorded by your nurse or physician.' : 'No vital signs have been recorded for this patient yet.'}
        </div>
        {canRecordVitals && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
            <Activity className="w-10 h-10 text-purple-400/40 mx-auto mb-3" />
            <p className="text-white font-semibold mb-2">No Vitals Recorded Yet</p>
            <p className="text-purple-300 text-sm mb-4">Record the first set of vital signs for this patient.</p>
            <button
              onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
              disabled={!state.online}
              className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-lg text-sm font-medium transition-all mx-auto"
            >
              <Plus className="w-4 h-4" />
              Record First Vitals
            </button>
          </div>
        )}
      </div>
    );
  }

  const chartConfigs = {
    temperature: { label: 'Temperature', unit: '°C', color: '#f97316', threshold: 38.0 },
    heartRate: { label: 'Heart Rate', unit: 'bpm', color: '#ef4444', threshold: 120 },
    bloodPressure: { label: 'Blood Pressure (Systolic)', unit: 'mmHg', color: '#3b82f6', threshold: 160 },
    spO2: { label: 'SpO2', unit: '%', color: '#10b981', threshold: 92 },
    respiration: { label: 'Respiration', unit: '/min', color: '#8b5cf6', threshold: 24 },
  };

  const getChartData = () => {
    const sliceCount = timeRange === '3H' ? 3 : timeRange === '6H' ? 6 : 12;
    return patient.vitals.slice(-sliceCount).map((v) => ({
      time: v.time,
      value:
        chartMetric === 'bloodPressure'
          ? v.bloodPressureSystolic
          : chartMetric === 'temperature'
          ? v.temperature
          : chartMetric === 'heartRate'
          ? v.heartRate
          : chartMetric === 'spO2'
          ? v.spO2
          : v.respiration,
      alert:
        chartMetric === 'temperature'
          ? v.temperature > 38.0
          : chartMetric === 'heartRate'
          ? v.heartRate > 120
          : chartMetric === 'bloodPressure'
          ? v.bloodPressureSystolic > 160
          : chartMetric === 'spO2'
          ? v.spO2 < 92
          : v.respiration > 24,
    }));
  };

  const getVitalStatus = (value: number, type: string) => {
    const ranges: Record<string, { normal: [number, number]; warning: [number, number] }> = {
      temperature: { normal: [36.1, 37.5], warning: [35.5, 38.5] },
      heartRate: { normal: [60, 100], warning: [50, 120] },
      bpSystolic: { normal: [90, 140], warning: [80, 160] },
      bpDiastolic: { normal: [60, 90], warning: [50, 100] },
      spO2: { normal: [95, 100], warning: [90, 100] },
      respiration: { normal: [12, 20], warning: [10, 24] },
      pain: { normal: [0, 3], warning: [0, 6] },
    };
    const range = ranges[type];
    if (!range) return 'normal';
    if (value >= range.normal[0] && value <= range.normal[1]) return 'normal';
    if (value >= range.warning[0] && value <= range.warning[1]) return 'warning';
    return 'critical';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':   return 'text-green-300  bg-green-500/10  border-green-500/30';
      case 'warning':  return 'text-orange-300 bg-orange-500/10 border-orange-500/30';
      case 'critical': return 'text-red-300    bg-red-500/10    border-red-500/30';
      default:         return 'text-gray-300   bg-white/5       border-white/10';
    }
  };

  const vitalsCards = [
    {
      label: 'Temperature',
      value: `${latestVitals.temperature}°C`,
      icon: <Thermometer className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.temperature, 'temperature'),
      trend: patient.vitals.length > 1 ? latestVitals.temperature - patient.vitals[patient.vitals.length - 2].temperature : 0,
      waveType: 'eeg' as const,
      waveColor: latestVitals.temperature > 38 ? '#f97316' : latestVitals.temperature < 36.1 ? '#3b82f6' : '#10b981',
    },
    {
      label: 'Heart Rate',
      value: `${latestVitals.heartRate} bpm`,
      icon: <Heart className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.heartRate, 'heartRate'),
      trend: patient.vitals.length > 1 ? latestVitals.heartRate - patient.vitals[patient.vitals.length - 2].heartRate : 0,
      waveType: 'ecg' as const,
      waveColor: latestVitals.heartRate > 120 ? '#ef4444' : '#ef4444',
    },
    {
      label: 'Blood Pressure',
      value: `${latestVitals.bloodPressureSystolic}/${latestVitals.bloodPressureDiastolic}`,
      icon: <Activity className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.bloodPressureSystolic, 'bpSystolic'),
      trend: 0,
      waveType: 'pressure' as const,
      waveColor: latestVitals.bloodPressureSystolic > 140 ? '#f97316' : '#3b82f6',
    },
    {
      label: 'SpO2',
      value: `${latestVitals.spO2}%`,
      icon: <Droplets className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.spO2, 'spO2'),
      trend: patient.vitals.length > 1 ? latestVitals.spO2 - patient.vitals[patient.vitals.length - 2].spO2 : 0,
      waveType: 'spo2' as const,
      waveColor: latestVitals.spO2 < 92 ? '#ef4444' : latestVitals.spO2 < 95 ? '#f97316' : '#10b981',
    },
    {
      label: 'Respiration',
      value: `${latestVitals.respiration}/min`,
      icon: <Wind className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.respiration, 'respiration'),
      trend: patient.vitals.length > 1 ? latestVitals.respiration - patient.vitals[patient.vitals.length - 2].respiration : 0,
      waveType: 'respiration' as const,
      waveColor: latestVitals.respiration > 24 ? '#f97316' : '#8b5cf6',
    },
    {
      label: 'Pain Score',
      value: `${latestVitals.pain}/10`,
      icon: <AlertTriangle className="w-4 h-4" />,
      status: getVitalStatus(latestVitals.pain, 'pain'),
      trend: 0,
      waveType: 'eeg' as const,
      waveColor: latestVitals.pain > 6 ? '#ef4444' : latestVitals.pain > 3 ? '#f97316' : '#6366f1',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Role Banner */}
      <div className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${
        canRecordVitals ? 'bg-green-500/10 border-green-500/30 text-green-300' :
        role === '04'   ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' :
        role === '00'   ? 'bg-sky-500/10   border-sky-500/30   text-sky-300'   :
                          'bg-white/5      border-white/10      text-gray-400'
      }`}>
        <Activity className="w-4 h-4" />
        {role === '02' && 'Physician — you can record and review vital signs.'}
        {role === '03' && 'Nurse — you can record and review vital signs.'}
        {role === '04' && 'Pharmacist — vital signs shown for clinical reference.'}
        {role === '00' && 'Patient — your current vital signs (read-only).'}
        {role === '01' && 'Administrator — read-only vital signs record.'}
      </div>
      {/* Vital Signs Cards with live waveforms */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {vitalsCards.map((vital) => (
          <div
            key={vital.label}
            className="rounded-xl border border-white/10 bg-black/40 backdrop-blur-xl overflow-hidden flex flex-col transition-all hover:border-white/20 hover:shadow-lg"
            style={{ boxShadow: `0 0 20px ${vital.waveColor}18` }}
          >
            {/* Header: icon + label + value */}
            <div className="px-3 pt-3 pb-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span style={{ color: vital.waveColor }}>{vital.icon}</span>
                <span className="text-[9px] font-semibold uppercase tracking-widest text-gray-400">
                  {vital.label}
                </span>
              </div>
              <p className="text-base font-bold text-white leading-tight">{vital.value}</p>
              {vital.trend !== 0 && (
                <div className="flex items-center gap-0.5 mt-0.5">
                  <TrendingUp
                    className={`w-2.5 h-2.5 ${vital.trend > 0 ? 'text-red-400' : 'text-green-400 rotate-180'}`}
                  />
                  <span className="text-[9px] text-gray-400">
                    {vital.trend > 0 ? '+' : ''}{vital.trend.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
            {/* Live animated waveform */}
            <div className="mt-auto">
              <LiveWaveform
                color={vital.waveColor}
                waveType={vital.waveType}
                height={52}
                speed={vital.waveType === 'ecg' ? 2.2 : vital.waveType === 'respiration' ? 0.9 : 1.5}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-white">Trend Analysis</h3>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {latestVitals.time}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={chartMetric}
              onChange={(e) => setChartMetric(e.target.value as any)}
              className="text-xs border border-white/20 rounded-lg px-2 py-1.5 bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              style={{ colorScheme: 'dark' }}
            >
              <option value="temperature" className="bg-gray-800 text-white">Temperature</option>
              <option value="heartRate" className="bg-gray-800 text-white">Heart Rate</option>
              <option value="bloodPressure" className="bg-gray-800 text-white">Blood Pressure</option>
              <option value="spO2" className="bg-gray-800 text-white">SpO2</option>
              <option value="respiration" className="bg-gray-800 text-white">Respiration</option>
            </select>
            <div className="flex bg-white/10 rounded-lg p-0.5">
              {(['3H', '6H', '12H'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    timeRange === range
                      ? 'bg-white/20 text-white shadow-sm'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="p-4">
          <ChartComponent
            data={getChartData()}
            title={chartConfigs[chartMetric].label}
            color={chartConfigs[chartMetric].color}
            alertThreshold={chartConfigs[chartMetric].threshold}
            unit={chartConfigs[chartMetric].unit}
          />
        </div>
      </div>

      {/* Vitals History Table */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Vitals History</h3>
          {canRecordVitals && (
            <button
              onClick={() => dispatch({ type: 'TOGGLE_VITAL_ENTRY' })}
              disabled={!state.online}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded-lg text-xs font-medium transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Vitals
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5">
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Time</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Temp</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">HR</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">BP</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">SpO2</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Pain</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Resp</th>
                <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider">By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[...patient.vitals].reverse().map((vital, idx) => (
                <tr
                  key={vital.id}
                  className={`hover:bg-white/5 transition-colors ${idx === 0 ? 'bg-purple-500/5' : ''}`}
                >
                  <td className="px-4 py-2.5 text-xs text-gray-300 font-medium">{vital.time}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium ${vital.temperature > 38 ? 'text-orange-400' : 'text-white'}`}>
                      {vital.temperature}°C
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium ${vital.heartRate > 120 ? 'text-red-400' : 'text-white'}`}>
                      {vital.heartRate}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-white">{vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic}</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium ${vital.spO2 < 95 ? 'text-orange-400' : 'text-white'}`}>
                      {vital.spO2}%
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-white">{vital.pain}/10</td>
                  <td className="px-4 py-2.5">
                    <span className={`text-xs font-medium ${vital.respiration > 24 ? 'text-orange-400' : 'text-white'}`}>
                      {vital.respiration}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-400">{vital.recordedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

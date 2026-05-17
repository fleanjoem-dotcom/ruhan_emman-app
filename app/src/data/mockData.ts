import type { User, Patient, Alert, AuditLog } from '@/types';

// ─── USERS — only Admin by default. Admin will create all other accounts. ─────
export const mockUsers: User[] = [
  {
    id: 'U-008',
    name: 'System Administrator',
    role: 'Administrator',
    roleCode: '01',
    email: 'misadmin@ph.ph',
    unit: 'Admin',
    avatar: 'https://ui-avatars.com/api/?name=System+Administrator&background=6d28d9&color=fff',
  },
];

// ─── VITALS HELPER (used when admin creates patient accounts) ─────────────────
export const generateVitals = (patientId: string, baseTemp: number, baseHR: number, baseBP: number) => {
  const NOW = Date.now();
  return Array.from({ length: 7 }, (_, i) => {
    const ts = NOW - (6 - i) * 3600000;
    return {
      id: `V-${patientId}-${i}`,
      time: new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      timestamp: ts,
      temperature: parseFloat((baseTemp + (i % 2 === 0 ? 0.2 : -0.1)).toFixed(1)),
      heartRate: baseHR + (i % 3 === 0 ? 5 : -3),
      bloodPressureSystolic: baseBP + (i % 2 === 0 ? 4 : -2),
      bloodPressureDiastolic: Math.round((baseBP + (i % 2 === 0 ? 4 : -2)) * 0.65),
      spO2: 96 + (i % 3),
      pain: i % 3,
      respiration: 16 + (i % 4),
      recordedBy: 'System',
    };
  });
};

// ─── PATIENTS — empty by default, admin will create them ─────────────────────
export const mockPatients: Patient[] = [];

// ─── ALERTS — empty by default ────────────────────────────────────────────────
export const initialAlerts: Alert[] = [];

// ─── AUDIT LOGS — empty by default ────────────────────────────────────────────
export const initialAuditLogs: AuditLog[] = [];

// ─── UNITS LIST ───────────────────────────────────────────────────────────────
export const units = [
  'All Units',
  'Emergency Room (ER)',
  'Intensive Care Unit (ICU)',
  'Neonatal Intensive Care Unit (NICU)',
  'Pediatric Intensive Care Unit (PICU)',
];

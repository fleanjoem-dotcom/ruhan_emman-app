export type UserRole = 'Patient' | 'Administrator' | 'Physician' | 'Nurse' | 'Pharmacist';
export type UserRoleCode = '00' | '01' | '02' | '03' | '04';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  roleCode: UserRoleCode;
  email: string;
  avatar: string;
  unit?: string;
  assignedWard?: string; // For nurses
  assignedPatients?: string[]; // For physicians
  isCentralizedAccount?: boolean; // For nurse/pharmacy stations
  isOnline?: boolean; // Online/offline status
  lastActivity?: number; // Timestamp of last activity
}

export interface Patient {
  id: string;
  patientId: string; // Unique P-XXXXX format
  name: string;
  bed: string;
  unit: string;
  ward: string; // Added for ward-based access control
  assignedPhysician: string; // Physician ID
  assignedPhysicianName: string;
  assignedNurse?: string;
  diagnosis: string;
  admitDate: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  allergies: string[];
  vitals: VitalSigns[];
  alerts: Alert[];
  medications: Medication[];
  labs: LabResult[];
  notes: ClinicalNote[];
  orders: MedicalOrder[]; // Added for order management
  status: 'Stable' | 'Critical' | 'At Risk' | 'Recovering';
}

export interface VitalSigns {
  id: string;
  time: string;
  timestamp: number;
  temperature: number;
  heartRate: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  spO2: number;
  pain: number;
  respiration: number;
  recordedBy: string;
}

export type AlertLevel = 'critical' | 'high' | 'moderate' | 'low';

export interface Alert {
  id: string;
  patientId: string;
  patientName: string;
  type: string;
  message: string;
  level: AlertLevel;
  timestamp: number;
  acknowledged: boolean;
  resolved: boolean;
  vitalParam?: string;
  value?: string;
}

// Medication status pipeline: ordered → verified → administered
// ordered   = physician just prescribed, awaiting pharmacist review
// verified  = pharmacist reviewed & dispensed, ready for nurse to administer
// scheduled = legacy / pre-workflow (nurse can administer)
// administered = nurse gave it
export type MedicationStatus = 'ordered' | 'verified' | 'scheduled' | 'administered' | 'overdue' | 'discontinued' | 'prn' | 'pending';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  dose?: string;        // alias used in some views
  route: string;
  frequency: string;
  instructions?: string;
  scheduledTime: string;
  nextDoseTime?: string;
  status: MedicationStatus;
  // Physician
  orderedBy?: string;
  prescribedBy?: string; // alias for orderedBy
  orderedTime?: string;
  // Pharmacist
  verifiedBy?: string;
  verifiedTime?: string;
  dispensedBy?: string;
  // Nurse
  administeredBy?: string;
  administeredTime?: string;
  delayReason?: string;
  notes?: string;
}

export type OrderType = 'medication' | 'lab' | 'procedure' | 'consultation' | 'other';
export type OrderStatus = 'pending' | 'acknowledged' | 'in-progress' | 'completed' | 'cancelled';
export type OrderPriority = 'routine' | 'urgent' | 'stat';

export interface MedicalOrder {
  id: string;
  type: OrderType;
  patientId: string;
  patientName: string;
  orderedBy: string; // Physician ID
  orderedByName: string;
  orderTime: string;
  status: OrderStatus;
  priority: OrderPriority;
  details: string;
  medicationDetails?: {
    medicationName: string;
    dosage: string;
    route: string;
    frequency: string;
    schedule: string;
  };
  routedTo: string[]; // Array of role codes or user IDs
  acknowledgedBy?: string[];
  completedBy?: string;
  completedTime?: string;
  isVerbalOrder?: boolean;
  verifiedBy?: string;
  verifiedTime?: string;
  linkedOrderId?: string; // For linked orders across roles
  notes?: string;
}

export interface LabTest {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'normal' | 'low' | 'high' | 'critical';
}

export interface LabResult {
  id: string;
  type: string;
  status: 'ordered' | 'pending' | 'final' | 'cancelled';
  orderedDate: string;
  resultDate?: string;
  orderedBy: string;
  tests: LabTest[];
  notes?: string;
}

export interface ClinicalNote {
  id: string;
  author: string;
  role: string;
  timestamp: number;
  type: 'progress' | 'nursing' | 'physician' | 'pharmacy' | 'discharge';
  content: string;
}

export type AppView = 'landing' | 'login' | 'register' | 'adminLogin' | 'dashboard' | 'patients' | 'timeline' | 'users' | 'settings' | 'audit' | 'profile';
export type DashboardTab = 'vitals' | 'labs' | 'medications' | 'notes' | 'alerts' | 'orders';

export interface Notification {
  id: string;
  type: 'medication-order' | 'alert' | 'order-update' | 'system' | 'vitals-update' | 'note-added' | 'lab-result' | 'medication-update';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  relatedPatientId?: string;
  relatedOrderId?: string;
  actionRequired?: boolean;
  pending?: boolean; // True if created while offline, waiting to be sent
  updatedBy?: string; // Who made the update (physician name)
}

export interface AppState {
  isAuthenticated: boolean;
  currentUser: User | null;
  patients: Patient[];
  selectedPatientId: string | null;
  selectedUnit: string;
  online: boolean;
  syncStatus: 'synced' | 'syncing' | 'unsynced';
  currentView: AppView;
  dashboardTab: DashboardTab;
  showVitalEntry: boolean;
  alerts: Alert[];
  auditLogs: AuditLog[];
  notifications: Notification[]; // Added for real-time notifications
  medicalOrders: MedicalOrder[]; // Added for order management
  sidebarOpen: boolean;
  lastActivity: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  timestamp: number;
  details?: string;
}

export interface ChartDataPoint {
  time: string;
  value: number;
  alert?: boolean;
}

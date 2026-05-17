import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import type { AppState, User, Patient, Alert, DashboardTab, AuditLog, Notification } from '@/types';
import { mockUsers, mockPatients, initialAlerts, initialAuditLogs } from '@/data/mockData';

const ACTIVITY_CHECK_INTERVAL = 60000; // Check every minute — session timeout is read from settings dynamically
const USERS_STORAGE_KEY = 'synthera_users';
const STORAGE_VERSION_KEY = 'synthera_storage_v';
const CURRENT_STORAGE_VERSION = '6'; // Bumped — clean slate, admin creates all users

// Save users to localStorage
const saveUsersToStorage = (users: User[]) => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users to localStorage:', error);
  }
};

// Load users from localStorage or use default mockUsers
const loadUsersFromStorage = (): User[] => {
  try {
    // Version check — if storage version doesn't match, wipe and reseed
    const storedVersion = localStorage.getItem(STORAGE_VERSION_KEY);
    if (storedVersion !== CURRENT_STORAGE_VERSION) {
      localStorage.removeItem(USERS_STORAGE_KEY);
      localStorage.removeItem('synthera_patients'); // Also wipe stale patients
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
      const fresh = [...mockUsers];
      saveUsersToStorage(fresh);
      return fresh;
    }

    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (stored) {
      const parsed: User[] = JSON.parse(stored);
      // Deduplicate by id — safety net against any future corruption
      const seen = new Set<string>();
      const deduped = parsed.filter(u => {
        if (!u?.id || seen.has(u.id)) return false;
        seen.add(u.id);
        return true;
      });
      // Ensure the default admin always exists
      const hasAdmin = deduped.some(u => u.roleCode === '01');
      if (!hasAdmin) {
        deduped.unshift(...mockUsers.filter(u => u.roleCode === '01'));
      }
      return deduped;
    }
  } catch (error) {
    console.error('Error loading users from localStorage — resetting:', error);
    localStorage.removeItem(USERS_STORAGE_KEY);
  }
  return [...mockUsers];
};

// Initialize users from storage
const persistedUsers = loadUsersFromStorage();

// ─── Patient Persistence ────────────────────────────────────────────────────
const PATIENTS_STORAGE_KEY = 'synthera_patients';

const savePatientsToStorage = (patients: Patient[]) => {
  try {
    localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
  } catch (error) {
    console.error('Error saving patients to localStorage:', error);
  }
};

const loadPatientsFromStorage = (): Patient[] => {
  try {
    const stored = localStorage.getItem(PATIENTS_STORAGE_KEY);
    if (stored) {
      const parsed: Patient[] = JSON.parse(stored);
      // Deduplicate by id — safety net
      const seen = new Set<string>();
      return parsed.filter(p => {
        if (!p?.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
    }
  } catch (error) {
    console.error('Error loading patients from localStorage — resetting:', error);
    localStorage.removeItem(PATIENTS_STORAGE_KEY);
  }
  return [];
};

const persistedPatients = (() => {
  const loaded = loadPatientsFromStorage();
  if (loaded.length === 0 && mockPatients.length > 0) {
    // First run or after version reset — seed from mockPatients
    savePatientsToStorage(mockPatients);
    return [...mockPatients];
  }
  return loaded;
})();

type AppAction =
  | { type: 'LOGIN'; user: User }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_USER'; user: User }
  | { type: 'UPDATE_USER'; userId: string; updates: Partial<User> }
  | { type: 'DELETE_USER'; userId: string }
  | { type: 'REFRESH_USERS' }  // New action to force re-read from storage
  | { type: 'ADD_PATIENT'; patient: Patient }
  | { type: 'UPDATE_PATIENT'; patientId: string; updates: Partial<Patient> }
  | { type: 'SELECT_PATIENT'; patientId: string }
  | { type: 'SET_UNIT'; unit: string }
  | { type: 'TOGGLE_ONLINE' }
  | { type: 'SET_SYNC_STATUS'; status: 'synced' | 'syncing' | 'unsynced' }
  | { type: 'SET_VIEW'; view: AppState['currentView'] }
  | { type: 'SET_DASHBOARD_TAB'; tab: DashboardTab }
  | { type: 'TOGGLE_VITAL_ENTRY' }
  | { type: 'ADD_ALERT'; alert: Alert }
  | { type: 'ACKNOWLEDGE_ALERT'; alertId: string }
  | { type: 'RESOLVE_ALERT'; alertId: string }
  | { type: 'ADD_VITALS'; patientId: string; vitals: Patient['vitals'][0] }
  | { type: 'ADD_NOTE'; patientId: string; note: Patient['notes'][0] }
  | { type: 'ADMINISTER_MEDICATION'; patientId: string; medicationId: string }
  | { type: 'ADD_MEDICATION'; patientId: string; medication: Patient['medications'][0] }
  | { type: 'DISCONTINUE_MEDICATION'; patientId: string; medicationId: string; reason?: string }
  | { type: 'VERIFY_MEDICATION'; patientId: string; medicationId: string }
  | { type: 'ADD_NOTIFICATION'; notification: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; notificationId: string }
  | { type: 'CLEAR_NOTIFICATIONS' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'UPDATE_ACTIVITY' }
  | { type: 'ADD_AUDIT_LOG'; log: AuditLog }
  | { type: 'SYNC_COMPLETE' };

const initialState: AppState = {
  isAuthenticated: false,
  currentUser: null,
  patients: persistedPatients,  // Loaded from localStorage — survives page refresh
  selectedPatientId: null,
  selectedUnit: 'All Units',
  online: true,
  syncStatus: 'synced',
  currentView: 'landing',
  dashboardTab: 'vitals',
  showVitalEntry: false,
  alerts: initialAlerts,
  auditLogs: initialAuditLogs,
  notifications: [],
  medicalOrders: [],
  sidebarOpen: true,
  lastActivity: Date.now(),
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOGIN': {
      // Determine initial view based on role
      const loginView = action.user.roleCode === '01' ? 'users' : 'dashboard';
      // For patients: auto-select their linked patient record
      let autoSelectedPatientId = state.selectedPatientId;
      if (action.user.roleCode === '00') {
        const linkedPatient = state.patients.find(p => p.patientId === action.user.id);
        if (linkedPatient) autoSelectedPatientId = linkedPatient.id;
      }
      return {
        ...state,
        isAuthenticated: true,
        currentUser: action.user,
        currentView: loginView,
        selectedPatientId: autoSelectedPatientId,
        lastActivity: Date.now(),
      };
    }
    case 'REGISTER_USER':
      // Add new user to persisted users only if not already present
      if (!persistedUsers.some(u => u.id === action.user.id)) {
        persistedUsers.push(action.user);
        saveUsersToStorage(persistedUsers);
      }
      return {
        ...state,
        lastActivity: Date.now(),
      };
    case 'UPDATE_USER':
      // Update user in persisted users
      const userIndex = persistedUsers.findIndex(u => u.id === action.userId);
      if (userIndex !== -1) {
        persistedUsers[userIndex] = { ...persistedUsers[userIndex], ...action.updates };
        saveUsersToStorage(persistedUsers);
      }
      return {
        ...state,
        lastActivity: Date.now(),
      };
    case 'DELETE_USER':
      // Remove user from persisted users
      const deleteIndex = persistedUsers.findIndex(u => u.id === action.userId);
      if (deleteIndex !== -1) {
        persistedUsers.splice(deleteIndex, 1);
        saveUsersToStorage(persistedUsers);
      }
      return {
        ...state,
        lastActivity: Date.now(),
      };
    case 'ADD_PATIENT': {
      // Only add if not already present
      if (state.patients.some(p => p.id === action.patient.id)) return state;
      const updatedOnAdd = [...state.patients, action.patient];
      savePatientsToStorage(updatedOnAdd);
      return { ...state, patients: updatedOnAdd, lastActivity: Date.now() };
    }
    case 'UPDATE_PATIENT': {
      const updatedPatients = state.patients.map(p =>
        p.id === action.patientId ? { ...p, ...action.updates } : p
      );
      savePatientsToStorage(updatedPatients);
      return { ...state, patients: updatedPatients, lastActivity: Date.now() };
    }
    case 'LOGOUT':
      // Patients persist across sessions — medical records must never be lost
      return {
        ...initialState,
        patients: persistedPatients,
        alerts: initialAlerts,
        auditLogs: initialAuditLogs,
        notifications: [],
        medicalOrders: [],
      };
    case 'SELECT_PATIENT':
      return { ...state, selectedPatientId: action.patientId, lastActivity: Date.now() };
    case 'SET_UNIT':
      return { ...state, selectedUnit: action.unit, lastActivity: Date.now() };
    case 'TOGGLE_ONLINE': {
      const goingOnline = !state.online;
      
      // When going online, mark all pending notifications as sent (pending: false)
      const updatedNotifications = goingOnline
        ? state.notifications.map(n => n.pending ? { ...n, pending: false } : n)
        : state.notifications;
      
      return {
        ...state,
        online: goingOnline,
        notifications: updatedNotifications,
        syncStatus: goingOnline ? 'synced' : 'unsynced',
        lastActivity: Date.now(),
      };
    }
    case 'SET_SYNC_STATUS':
      return { ...state, syncStatus: action.status };
    case 'SET_VIEW':
      return { ...state, currentView: action.view, lastActivity: Date.now() };
    case 'SET_DASHBOARD_TAB':
      return { ...state, dashboardTab: action.tab, lastActivity: Date.now() };
    case 'TOGGLE_VITAL_ENTRY':
      return { ...state, showVitalEntry: !state.showVitalEntry, lastActivity: Date.now() };
    case 'ADD_ALERT':
      return {
        ...state,
        alerts: [action.alert, ...state.alerts],
        patients: state.patients.map((p) =>
          p.id === action.alert.patientId
            ? { ...p, alerts: [action.alert, ...p.alerts] }
            : p
        ),
        lastActivity: Date.now(),
      };
    case 'ACKNOWLEDGE_ALERT':
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.alertId ? { ...a, acknowledged: true } : a
        ),
        lastActivity: Date.now(),
      };
    case 'RESOLVE_ALERT':
      return {
        ...state,
        alerts: state.alerts.map((a) =>
          a.id === action.alertId ? { ...a, resolved: true } : a
        ),
        patients: state.patients.map((p) => ({
          ...p,
          alerts: p.alerts.map((a) =>
            a.id === action.alertId ? { ...a, resolved: true } : a
          ),
        })),
        lastActivity: Date.now(),
      };
    case 'ADD_VITALS': {
      const withVitals = state.patients.map((p) =>
        p.id === action.patientId ? { ...p, vitals: [...p.vitals, action.vitals] } : p
      );
      savePatientsToStorage(withVitals);
      return { ...state, patients: withVitals, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'ADD_NOTE': {
      const withNote = state.patients.map((p) =>
        p.id === action.patientId ? { ...p, notes: [action.note, ...p.notes] } : p
      );
      savePatientsToStorage(withNote);
      return { ...state, patients: withNote, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'ADMINISTER_MEDICATION': {
      const withMed = state.patients.map((p) =>
        p.id === action.patientId
          ? {
              ...p,
              medications: p.medications.map((m) =>
                m.id === action.medicationId
                  ? {
                      ...m,
                      status: 'administered' as const,
                      administeredBy: state.currentUser?.name || 'Unknown',
                      administeredTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                    }
                  : m
              ),
            }
          : p
      );
      savePatientsToStorage(withMed);
      return { ...state, patients: withMed, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'ADD_MEDICATION': {
      const withNewMed = state.patients.map((p) =>
        p.id === action.patientId
          ? { ...p, medications: [...p.medications, action.medication] }
          : p
      );
      savePatientsToStorage(withNewMed);
      return { ...state, patients: withNewMed, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'DISCONTINUE_MEDICATION': {
      const withDisc = state.patients.map((p) =>
        p.id === action.patientId
          ? {
              ...p,
              medications: p.medications.map((m) =>
                m.id === action.medicationId
                  ? { ...m, status: 'discontinued' as const, notes: action.reason ? `Discontinued: ${action.reason}` : m.notes }
                  : m
              ),
            }
          : p
      );
      savePatientsToStorage(withDisc);
      return { ...state, patients: withDisc, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'VERIFY_MEDICATION': {
      const withVerified = state.patients.map(p =>
        p.id === action.patientId
          ? {
              ...p,
              medications: p.medications.map(m =>
                m.id === action.medicationId
                  ? {
                      ...m,
                      status: 'verified' as const,
                      verifiedBy: state.currentUser?.name || 'Pharmacist',
                      verifiedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                      dispensedBy: state.currentUser?.name || 'Pharmacist',
                    }
                  : m
              ),
            }
          : p
      );
      savePatientsToStorage(withVerified);
      return { ...state, patients: withVerified, syncStatus: state.online ? 'synced' : 'unsynced', lastActivity: Date.now() };
    }
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.notification, ...state.notifications] };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.notificationId ? { ...n, read: true } : n
        ),
      };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'UPDATE_ACTIVITY':
      return { ...state, lastActivity: Date.now() };
    case 'ADD_AUDIT_LOG':
      return { ...state, auditLogs: [action.log, ...state.auditLogs] };
    case 'SYNC_COMPLETE':
      return { ...state, syncStatus: 'synced', lastActivity: Date.now() };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (email: string, password: string, isAdminPortal?: boolean) => Promise<{ success: boolean; reason?: 'invalid' | 'admin-blocked' | 'non-admin-blocked' }>;
  register: (userData: { name: string; email: string; password: string; role: string; physicianId?: string; physicianName?: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  // Admin functions
  getAllUsers: () => User[];
  createUserAsAdmin: (userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    unit?: string;
    assignedWard?: string;
    assignedPhysicianId?: string;
    assignedPhysicianName?: string;
  }) => Promise<{ success: boolean; message: string; user?: User }>;
  updateUser: (userId: string, updates: Partial<User>) => Promise<{ success: boolean; message: string }>;
  deleteUser: (userId: string) => Promise<{ success: boolean; message: string }>;
  isAdmin: () => boolean;
  // Patient access
  getPatientById: (id: string) => Patient | undefined;
  getAccessiblePatients: () => Patient[];
  getActiveAlerts: () => Alert[];
  canAccessView: (view: string) => boolean;
  canAccessPatient: (patientId: string) => boolean;
  canViewAlerts: () => boolean;
  canViewLabResults: () => boolean;
  canCreateOrders: () => boolean;
  canAdministerMedications: () => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const login = useCallback(async (
    email: string,
    password: string,
    isAdminPortal = false
  ): Promise<{ success: boolean; reason?: 'invalid' | 'admin-blocked' | 'non-admin-blocked' }> => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const currentUsers = loadUsersFromStorage();
    const user = currentUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && password.length > 0
    );
    if (!user) return { success: false, reason: 'invalid' };

    // ── Portal enforcement ──────────────────────────────────────────────────
    // Admin accounts: ONLY allowed via the Admin Portal (isAdminPortal === true)
    if (user.roleCode === '01' && !isAdminPortal) {
      return { success: false, reason: 'admin-blocked' };
    }
    // Non-admin accounts: NOT allowed via the Admin Portal
    if (user.roleCode !== '01' && isAdminPortal) {
      return { success: false, reason: 'non-admin-blocked' };
    }

    // ── Proceed with login ──────────────────────────────────────────────────
    const updatedUsers = currentUsers.map(u => 
      u.id === user.id 
        ? { ...u, isOnline: true, lastActivity: Date.now() }
        : u
    );
    saveUsersToStorage(updatedUsers);
    
    const updatedUser = updatedUsers.find(u => u.id === user.id)!;
    dispatch({ type: 'LOGIN', user: updatedUser });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        action: 'LOGIN',
        resource: isAdminPortal ? 'Admin Portal' : 'System',
        timestamp: Date.now(),
      },
    });
    return { success: true };
  }, []);

  const register = useCallback(async (userData: { name: string; email: string; password: string; role: string; physicianId?: string; physicianName?: string }): Promise<{ success: boolean; message: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const currentUsers = loadUsersFromStorage();
    
    // Check if email already exists
    const existingUser = currentUsers.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existingUser) {
      return { success: false, message: 'Email already registered. Please use a different email.' };
    }

    // Map role to role code
    const roleMapping: Record<string, { role: string; roleCode: string }> = {
      'patient': { role: 'Patient', roleCode: '00' },
      'physician': { role: 'Physician', roleCode: '02' },
      'nurse': { role: 'Nurse', roleCode: '03' },
      'pharmacist': { role: 'Pharmacist', roleCode: '04' },
    };

    const roleInfo = roleMapping[userData.role.toLowerCase()];
    if (!roleInfo) {
      return { success: false, message: 'Invalid role selected.' };
    }

    const userId = `U-${Date.now()}`;

    // Create new user
    const newUser: User = {
      id: userId,
      name: userData.name,
      role: roleInfo.role as any,
      roleCode: roleInfo.roleCode as any,
      email: userData.email,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random`,
      unit: roleInfo.roleCode === '00' ? undefined : 'General',
    };

    dispatch({ type: 'REGISTER_USER', user: newUser });

    // Auto-create a linked Patient record for Patient role accounts
    if (roleInfo.roleCode === '00') {
      const patientNumber = String(Math.floor(10000 + Math.random() * 90000));
      const newPatient: Patient = {
        id: `P-${patientNumber}`,
        patientId: userId, // Links to the User ID
        name: userData.name,
        bed: 'Unassigned',
        unit: 'General',
        ward: 'General',
        assignedPhysician: userData.physicianId || '',
        assignedPhysicianName: userData.physicianName || 'Unassigned',
        assignedNurse: '',
        diagnosis: 'Pending Assessment',
        admitDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        age: 0,
        gender: 'Other',
        allergies: [],
        vitals: [],
        alerts: [],
        medications: [],
        labs: [],
        notes: [],
        orders: [],
        status: 'Stable',
      };
      dispatch({ type: 'ADD_PATIENT', patient: newPatient });

      // ── Bidirectional link: add patient to physician's assignedPatients ──
      if (userData.physicianId) {
        const updatedUsers = loadUsersFromStorage();
        const physician = updatedUsers.find(u => u.id === userData.physicianId);
        if (physician) {
          const updatedAssigned = [...(physician.assignedPatients || []), newPatient.id];
          const finalUsers = updatedUsers.map(u =>
            u.id === userData.physicianId
              ? { ...u, assignedPatients: updatedAssigned }
              : u
          );
          saveUsersToStorage(finalUsers);
        }
      }
    }

    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: newUser.id,
        userName: newUser.name,
        action: 'USER_REGISTERED',
        resource: 'System',
        timestamp: Date.now(),
        details: `New ${roleInfo.role} account created`,
      },
    });

    return { success: true, message: 'Registration successful! You can now log in.' };
  }, []);

  // Admin Functions
  const getAllUsers = useCallback((): User[] => {
    return loadUsersFromStorage();
  }, []);

  const isAdmin = useCallback((): boolean => {
    return state.currentUser?.roleCode === '01';
  }, [state.currentUser]);

  const createUserAsAdmin = useCallback(async (userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    unit?: string;
    assignedWard?: string;
    assignedPhysicianId?: string;
    assignedPhysicianName?: string;
  }): Promise<{ success: boolean; message: string; user?: User }> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!isAdmin()) {
      return { success: false, message: 'Unauthorized. Only administrators can create users.' };
    }

    const existingUser = persistedUsers.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existingUser) {
      return { success: false, message: 'Email already exists. Please use a different email.' };
    }

    const roleMapping: Record<string, { role: string; roleCode: string }> = {
      'patient':       { role: 'Patient',       roleCode: '00' },
      'administrator': { role: 'Administrator',  roleCode: '01' },
      'physician':     { role: 'Physician',      roleCode: '02' },
      'nurse':         { role: 'Nurse',          roleCode: '03' },
      'pharmacist':    { role: 'Pharmacist',     roleCode: '04' },
    };

    const roleInfo = roleMapping[userData.role.toLowerCase()];
    if (!roleInfo) return { success: false, message: 'Invalid role selected.' };

    const userId = `U-${Date.now()}`;

    const newUser: User = {
      id: userId,
      name: userData.name,
      role: roleInfo.role as any,
      roleCode: roleInfo.roleCode as any,
      email: userData.email,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random`,
      unit: userData.unit,
      assignedWard: userData.assignedWard || userData.unit,
    };

    dispatch({ type: 'REGISTER_USER', user: newUser });

    // ── Patient Account: auto-create linked Patient record ──────────────────
    if (roleInfo.roleCode === '00') {
      const patientNumber = String(Math.floor(10000 + Math.random() * 90000));
      // Unit is REQUIRED for patients — must be one of: ICU, ER, NICU, PICU
      const unit = userData.unit || 'ICU';

      // Use the explicitly selected physician; if none, find one in the same unit
      const autoPhysician = !userData.assignedPhysicianId
        ? persistedUsers.find(u => u.roleCode === '02' && u.unit === unit)
        : null;
      const physicianId   = userData.assignedPhysicianId   || autoPhysician?.id   || '';
      const physicianName = userData.assignedPhysicianName || autoPhysician?.name || 'Unassigned';

      const newPatient: Patient = {
        id: `P-${patientNumber}`,
        patientId: userId,           // Links Patient record ↔ User account
        name: userData.name,
        bed: 'Unassigned',
        unit,
        ward: unit,                  // ward mirrors unit for nurse filter
        assignedPhysician:     physicianId,
        assignedPhysicianName: physicianName,
        assignedNurse: '',
        diagnosis: 'Pending Assessment',
        admitDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        age: 0,
        gender: 'Other',
        allergies: [],
        vitals: [],
        alerts: [],
        medications: [],
        labs: [],
        notes: [],
        orders: [],
        status: 'Stable',
      };

      dispatch({ type: 'ADD_PATIENT', patient: newPatient });
      // Note: No manual physician→patient linking needed.
      // Physicians see patients via unit-matching in getAccessiblePatients().
    }

    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || 'SYSTEM',
        userName: state.currentUser?.name || 'System',
        action: 'USER_CREATED_BY_ADMIN',
        resource: newUser.id,
        timestamp: Date.now(),
        details: `Admin created ${roleInfo.role} account: ${newUser.name}${
          roleInfo.roleCode === '00' && userData.assignedPhysicianName
            ? ` (assigned to ${userData.assignedPhysicianName})`
            : ''
        }`,
      },
    });

    return { success: true, message: `User ${newUser.name} created successfully!`, user: newUser };
  }, [state.currentUser, isAdmin]);

  const updateUser = useCallback(async (userId: string, updates: Partial<User>): Promise<{ success: boolean; message: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Check if current user is admin
    if (!isAdmin()) {
      return { success: false, message: 'Unauthorized. Only administrators can update users.' };
    }

    const user = persistedUsers.find(u => u.id === userId);
    if (!user) {
      return { success: false, message: 'User not found.' };
    }

    // Check if email is being changed and if it already exists
    if (updates.email && updates.email !== user.email) {
      const existingUser = persistedUsers.find(u => u.email.toLowerCase() === updates.email?.toLowerCase() && u.id !== userId);
      if (existingUser) {
        return { success: false, message: 'Email already exists. Please use a different email.' };
      }
    }

    dispatch({ type: 'UPDATE_USER', userId, updates });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || 'SYSTEM',
        userName: state.currentUser?.name || 'System',
        action: 'USER_UPDATED_BY_ADMIN',
        resource: userId,
        timestamp: Date.now(),
        details: `Admin updated user: ${user.name}`,
      },
    });

    return { success: true, message: 'User updated successfully!' };
  }, [state.currentUser, isAdmin]);

  const deleteUser = useCallback(async (userId: string): Promise<{ success: boolean; message: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Check if current user is admin
    if (!isAdmin()) {
      return { success: false, message: 'Unauthorized. Only administrators can delete users.' };
    }

    const user = persistedUsers.find(u => u.id === userId);
    if (!user) {
      return { success: false, message: 'User not found.' };
    }

    // Prevent deleting own account
    if (userId === state.currentUser?.id) {
      return { success: false, message: 'Cannot delete your own account.' };
    }

    dispatch({ type: 'DELETE_USER', userId });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || 'SYSTEM',
        userName: state.currentUser?.name || 'System',
        action: 'USER_DELETED_BY_ADMIN',
        resource: userId,
        timestamp: Date.now(),
        details: `Admin deleted user: ${user.name}`,
      },
    });

    return { success: true, message: 'User deleted successfully!' };
  }, [state.currentUser, isAdmin]);

  const logout = useCallback(() => {
    if (state.currentUser) {
      // Set user as offline
      const user = persistedUsers.find(u => u.id === state.currentUser?.id);
      if (user) {
        user.isOnline = false;
        user.lastActivity = Date.now();
        saveUsersToStorage(persistedUsers);
      }
      
      dispatch({
        type: 'ADD_AUDIT_LOG',
        log: {
          id: `LOG-${Date.now()}`,
          userId: state.currentUser.id,
          userName: state.currentUser.name,
          action: 'LOGOUT',
          resource: 'System',
          timestamp: Date.now(),
        },
      });
    }
    dispatch({ type: 'LOGOUT' });
  }, [state.currentUser]);

  const getPatientById = useCallback(
    (id: string) => state.patients.find((p) => p.id === id),
    [state.patients]
  );

  // Role-based patient filtering
  const getAccessiblePatients = useCallback((): Patient[] => {
    if (!state.currentUser) return [];
    
    const { roleCode, assignedPatients, assignedWard } = state.currentUser;
    const userId = state.currentUser.id;
    
    // 00 - Patient: Only their own linked record (patientId === user.id)
    if (roleCode === '00') {
      return state.patients.filter(p => p.patientId === userId);
    }
    
    // 01 - Administrator: Full access to all patients
    if (roleCode === '01') {
      return state.patients;
    }
    
    // 02 - Physician: See all patients in their unit + explicitly assigned patients
    // Primary rule: unit-based (physician's unit === patient's unit)
    // Secondary rule: explicit assignment (assignedPhysician === userId) as fallback
    if (roleCode === '02') {
      const physicianUnit = state.currentUser.unit ||
        persistedUsers.find(u => u.id === userId)?.unit;
      return state.patients.filter(p =>
        // Unit match — primary access rule for physicians
        (physicianUnit && (p.unit === physicianUnit || p.ward === physicianUnit)) ||
        // Explicit assignment — fallback for cross-unit consults or unassigned unit
        p.assignedPhysician === userId
      );
    }
    
    // 03 - Nurse: Patients in their assigned ward/unit ONLY
    // Nurses are locked to one unit (ICU/ER/NICU/PICU) — they never see cross-unit patients
    if (roleCode === '03') {
      const nurseUnit = assignedWard || state.currentUser.unit ||
        persistedUsers.find(u => u.id === userId)?.unit;
      return state.patients.filter(p =>
        p.assignedNurse === userId ||
        (nurseUnit && (p.ward === nurseUnit || p.unit === nurseUnit))
      );
    }
    
    // 04 - Pharmacist: ALL patients across ALL units
    // Pharmacists are the only role with cross-unit access — they receive
    // physician medication orders from ICU, ER, NICU, and PICU
    if (roleCode === '04') {
      return state.patients;
    }
    
    return [];
  }, [state.currentUser, state.patients]);

  const canAccessPatient = useCallback((patientId: string): boolean => {
    if (!state.currentUser) return false;
    const accessiblePatients = getAccessiblePatients();
    return accessiblePatients.some(p => p.id === patientId);
  }, [state.currentUser, getAccessiblePatients]);

  const canViewAlerts = useCallback((): boolean => {
    if (!state.currentUser) return false;
    // Patients (00) cannot see alerts
    return state.currentUser.roleCode !== '00';
  }, [state.currentUser]);

  const canViewLabResults = useCallback((): boolean => {
    if (!state.currentUser) return false;
    const { roleCode } = state.currentUser;
    // Patients (00) and Pharmacists (04) cannot see lab results
    return roleCode !== '00' && roleCode !== '04';
  }, [state.currentUser]);

  const canCreateOrders = useCallback((): boolean => {
    if (!state.currentUser) return false;
    // Only Physicians (02) can create orders
    return state.currentUser.roleCode === '02';
  }, [state.currentUser]);

  const canAdministerMedications = useCallback((): boolean => {
    if (!state.currentUser) return false;
    // Only Nurses (03) can administer medications
    return state.currentUser.roleCode === '03';
  }, [state.currentUser]);

  const getActiveAlerts = useCallback(
    () => state.alerts.filter((a) => !a.resolved),
    [state.alerts]
  );

  const canAccessView = useCallback(
    (view: string) => {
      if (!state.currentUser) return false;
      const { roleCode } = state.currentUser;
      
      const permissions: Record<string, string[]> = {
        dashboard: ['00', '01', '02', '03', '04'], // All roles — patients see their own record
        patients:  ['01', '02', '03', '04'],        // Clinical staff only (not patients)
        timeline:  ['01', '02', '03'],              // Admin, Physician, Nurse
        users:     ['01'],                          // Admin only
        settings:  ['00', '01', '02', '03', '04'], // All roles
        audit:     ['01'],                          // Admin only
        profile:   ['00', '01', '02', '03', '04'], // All roles
      };
      
      return permissions[view]?.includes(roleCode) ?? false;
    },
    [state.currentUser]
  );

  // Session timeout check — reads timeout value dynamically from settings
  useEffect(() => {
    if (!state.isAuthenticated) return;
    const interval = setInterval(() => {
      const timeoutMs = (() => {
        try {
          const s = JSON.parse(localStorage.getItem('synthera_app_settings') ?? '{}');
          const mins = parseInt(s.sessionTimeout ?? '30');
          return (isNaN(mins) ? 30 : mins) * 60 * 1000;
        } catch { return 30 * 60 * 1000; }
      })();
      if (Date.now() - state.lastActivity > timeoutMs) {
        logout();
      }
    }, ACTIVITY_CHECK_INTERVAL);
    return () => clearInterval(interval);
  }, [state.isAuthenticated, state.lastActivity, logout]);

  // Activity tracking
  useEffect(() => {
    if (!state.isAuthenticated) return;
    const handleActivity = () => {
      dispatch({ type: 'UPDATE_ACTIVITY' });
      // Update user's online status and last activity
      if (state.currentUser) {
        const user = persistedUsers.find(u => u.id === state.currentUser?.id);
        if (user) {
          user.isOnline = true;
          user.lastActivity = Date.now();
          saveUsersToStorage(persistedUsers);
        }
      }
    };
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
    };
  }, [state.isAuthenticated, state.currentUser]);

  return (
    <AppContext.Provider
      value={{ 
        state, 
        dispatch, 
        login,
        register,
        logout,
        getAllUsers,
        createUserAsAdmin,
        updateUser,
        deleteUser,
        isAdmin,
        getPatientById, 
        getAccessiblePatients,
        getActiveAlerts, 
        canAccessView,
        canAccessPatient,
        canViewAlerts,
        canViewLabResults,
        canCreateOrders,
        canAdministerMedications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

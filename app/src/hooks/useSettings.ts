import { useState, useEffect } from 'react';

export interface AppSettings {
  // Security
  twoFactor: boolean;
  sessionTimeout: '15' | '30' | '60' | '120';
  autoLogout: boolean;
  passwordPolicy: 'NIST' | 'Standard';
  // Notifications
  criticalAlerts: 'push_sound' | 'push' | 'email' | 'none';
  highPriority: 'push' | 'email' | 'none';
  medicationReminders: boolean;
  labResults: boolean;
  // Privacy
  screenshotPrevention: boolean;
  tabBlur: boolean;
  auditLogging: 'comprehensive' | 'standard' | 'minimal';
  // Display
  theme: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
  chartAnimation: boolean;
}

export const SETTINGS_KEY = 'synthera_app_settings';

export const defaultSettings: AppSettings = {
  twoFactor: true,
  sessionTimeout: '30',
  autoLogout: true,
  passwordPolicy: 'NIST',
  criticalAlerts: 'push_sound',
  highPriority: 'push',
  medicationReminders: true,
  labResults: true,
  screenshotPrevention: true,
  tabBlur: true,
  auditLogging: 'comprehensive',
  theme: 'light',
  fontSize: 'medium',
  highContrast: false,
  chartAnimation: true,
};

export function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) return { ...defaultSettings, ...JSON.parse(stored) };
  } catch {}
  return { ...defaultSettings };
}

/** Returns the session timeout in milliseconds from current settings */
export function getSessionTimeoutMs(): number {
  const ms = parseInt(loadSettings().sessionTimeout) * 60 * 1000;
  return isNaN(ms) ? 30 * 60 * 1000 : ms;
}

/** React hook — always returns fresh settings, synced from localStorage */
export function useSettings(): AppSettings {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  useEffect(() => {
    // Sync on storage events from other tabs
    const onStorage = () => setSettings(loadSettings());
    window.addEventListener('storage', onStorage);

    // Poll for same-tab changes (SettingsView saves without triggering storage event)
    const poll = setInterval(() => setSettings(loadSettings()), 800);

    return () => {
      window.removeEventListener('storage', onStorage);
      clearInterval(poll);
    };
  }, []);

  return settings;
}

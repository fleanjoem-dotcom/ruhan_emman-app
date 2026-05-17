import { useState, useEffect } from 'react';
import { Shield, Bell, Eye, Monitor, Fingerprint, Settings, Save, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { type AppSettings, SETTINGS_KEY, defaultSettings } from '@/hooks/useSettings';

// ── Toggle Switch Component ───────────────────────────────────────────────────
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-transparent ${
        checked ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'bg-white/20'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

// ── Select Component ──────────────────────────────────────────────────────────
function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="px-3 py-1.5 bg-white/10 border border-purple-500/30 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-gray-900">
          {opt.label}
        </option>
      ))}
    </select>
  );
}

// ── Row Component ─────────────────────────────────────────────────────────────
function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-all group">
      <div>
        <p className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function SettingsView() {
  const { state } = useApp();
  const [saved, setSaved] = useState(false);

  // Load from localStorage
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) return { ...defaultSettings, ...JSON.parse(stored) };
    } catch {}
    return defaultSettings;
  });

  // Save to localStorage whenever settings change
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (confirm('Reset all settings to default? This cannot be undone.')) {
      setSettings(defaultSettings);
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
      setSaved(false);
    }
  };

  const sessionLabel = (v: string) =>
    ({ '15': '15 minutes', '30': '30 minutes', '60': '1 hour', '120': '2 hours' }[v] ?? v);
  const alertLabel = (v: string) =>
    ({ push_sound: 'Push + Sound', push: 'Push Only', email: 'Email', none: 'Disabled' }[v] ?? v);
  const auditLabel = (v: string) =>
    ({ comprehensive: 'Comprehensive', standard: 'Standard', minimal: 'Minimal' }[v] ?? v);
  const fontLabel = (v: string) =>
    ({ small: 'Small', medium: 'Medium', large: 'Large' }[v] ?? v);

  return (
    <div className="min-h-full bg-gradient-to-br from-gray-900 via-indigo-900 to-gray-900 relative overflow-hidden p-6">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 space-y-6 max-w-4xl mx-auto">

        {/* ── Header ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur-xl opacity-50 animate-pulse" />
                <div className="relative bg-gradient-to-br from-indigo-600 to-purple-600 p-4 rounded-2xl shadow-2xl">
                  <Settings className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">System Settings</h2>
                <p className="text-indigo-300 mt-1">Configure your account and system preferences</p>
              </div>
            </div>
            {/* Save / Reset */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-gray-300 hover:text-white rounded-xl text-sm font-medium transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={handleSave}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg ${
                  saved
                    ? 'bg-green-600 text-white shadow-green-500/30'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-purple-500/30 hover:scale-105'
                }`}
              >
                <Save className="w-4 h-4" />
                {saved ? 'Saved!' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Profile Card ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-50" />
              <img
                src={state.currentUser?.avatar}
                alt={state.currentUser?.name}
                className="relative w-16 h-16 rounded-full object-cover ring-2 ring-purple-500/50"
              />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{state.currentUser?.name}</h2>
              <p className="text-sm text-indigo-300">{state.currentUser?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-full text-xs font-medium">
                  {state.currentUser?.role}
                </span>
                <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 rounded-full text-xs font-medium">
                  {state.currentUser?.unit || 'All Units'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Security ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><Shield className="w-5 h-5 text-purple-400" /></div>
            <h3 className="text-lg font-semibold text-white">Security</h3>
          </div>
          <div className="divide-y divide-white/5">
            <SettingRow label="Two-Factor Authentication" description="Require a second verification step on login">
              <Toggle checked={settings.twoFactor} onChange={(v) => update('twoFactor', v)} />
            </SettingRow>
            <SettingRow label="Session Timeout" description="Automatically lock after inactivity">
              <Select
                value={settings.sessionTimeout}
                onChange={(v) => update('sessionTimeout', v)}
                options={[
                  { value: '15', label: '15 minutes' },
                  { value: '30', label: '30 minutes' },
                  { value: '60', label: '1 hour' },
                  { value: '120', label: '2 hours' },
                ]}
              />
            </SettingRow>
            <SettingRow label="Auto Logout" description="Sign out when the session expires">
              <Toggle checked={settings.autoLogout} onChange={(v) => update('autoLogout', v)} />
            </SettingRow>
            <SettingRow label="Password Policy" description="Enforcement standard for passwords">
              <Select
                value={settings.passwordPolicy}
                onChange={(v) => update('passwordPolicy', v)}
                options={[
                  { value: 'NIST', label: 'NIST Compliant' },
                  { value: 'Standard', label: 'Standard' },
                ]}
              />
            </SettingRow>
          </div>
        </div>

        {/* ── Notifications ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><Bell className="w-5 h-5 text-blue-400" /></div>
            <h3 className="text-lg font-semibold text-white">Notifications</h3>
          </div>
          <div className="divide-y divide-white/5">
            <SettingRow label="Critical Alerts" description="Immediate patient safety alerts">
              <Select
                value={settings.criticalAlerts}
                onChange={(v) => update('criticalAlerts', v)}
                options={[
                  { value: 'push_sound', label: 'Push + Sound' },
                  { value: 'push', label: 'Push Only' },
                  { value: 'email', label: 'Email Only' },
                  { value: 'none', label: 'Disabled' },
                ]}
              />
            </SettingRow>
            <SettingRow label="High Priority Alerts" description="Urgent but non-critical notifications">
              <Select
                value={settings.highPriority}
                onChange={(v) => update('highPriority', v)}
                options={[
                  { value: 'push', label: 'Push Only' },
                  { value: 'email', label: 'Email Only' },
                  { value: 'none', label: 'Disabled' },
                ]}
              />
            </SettingRow>
            <SettingRow label="Medication Reminders" description="Alerts for scheduled medications">
              <Toggle checked={settings.medicationReminders} onChange={(v) => update('medicationReminders', v)} />
            </SettingRow>
            <SettingRow label="Lab Results" description="Notify when lab results are ready">
              <Toggle checked={settings.labResults} onChange={(v) => update('labResults', v)} />
            </SettingRow>
          </div>
        </div>

        {/* ── Privacy ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-green-500/10 to-teal-500/10 flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><Eye className="w-5 h-5 text-green-400" /></div>
            <h3 className="text-lg font-semibold text-white">Privacy</h3>
          </div>
          <div className="divide-y divide-white/5">
            <SettingRow label="Screenshot Prevention" description="Block screen capture of patient data">
              <Toggle checked={settings.screenshotPrevention} onChange={(v) => update('screenshotPrevention', v)} />
            </SettingRow>
            <SettingRow label="Screen Watermark" description="Displays your name and timestamp on screen">
              <span className="text-xs text-indigo-300 font-medium max-w-xs text-right truncate">
                {state.currentUser?.name} | {new Date().toLocaleString()}
              </span>
            </SettingRow>
            <SettingRow label="Tab Blur on Switch" description="Blur content when switching browser tabs">
              <Toggle checked={settings.tabBlur} onChange={(v) => update('tabBlur', v)} />
            </SettingRow>
            <SettingRow label="Audit Logging" description="Level of activity logging for compliance">
              <Select
                value={settings.auditLogging}
                onChange={(v) => update('auditLogging', v)}
                options={[
                  { value: 'comprehensive', label: 'Comprehensive' },
                  { value: 'standard', label: 'Standard' },
                  { value: 'minimal', label: 'Minimal' },
                ]}
              />
            </SettingRow>
          </div>
        </div>

        {/* ── Display ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-pink-500/10 to-rose-500/10 flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg"><Monitor className="w-5 h-5 text-pink-400" /></div>
            <h3 className="text-lg font-semibold text-white">Display</h3>
          </div>
          <div className="divide-y divide-white/5">
            <SettingRow label="Theme" description="Colour scheme of the application">
              <Select
                value={settings.theme}
                onChange={(v) => update('theme', v)}
                options={[
                  { value: 'light', label: 'Clinical Light' },
                  { value: 'dark', label: 'Clinical Dark' },
                ]}
              />
            </SettingRow>
            <SettingRow label="Font Size" description="Text size across the dashboard">
              <Select
                value={settings.fontSize}
                onChange={(v) => update('fontSize', v)}
                options={[
                  { value: 'small', label: 'Small' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'large', label: 'Large' },
                ]}
              />
            </SettingRow>
            <SettingRow label="High Contrast Mode" description="Improve readability with stronger contrast">
              <Toggle checked={settings.highContrast} onChange={(v) => update('highContrast', v)} />
            </SettingRow>
            <SettingRow label="Chart Animation" description="Animate charts and data visualisations">
              <Toggle checked={settings.chartAnimation} onChange={(v) => update('chartAnimation', v)} />
            </SettingRow>
          </div>
        </div>

        {/* ── Current Settings Summary ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl">
              <Fingerprint className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">Active Configuration</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { label: 'Session Timeout', value: sessionLabel(settings.sessionTimeout) },
              { label: 'Critical Alerts', value: alertLabel(settings.criticalAlerts) },
              { label: 'Audit Logging', value: auditLabel(settings.auditLogging) },
              { label: 'Font Size', value: fontLabel(settings.fontSize) },
              { label: '2FA', value: settings.twoFactor ? 'Enabled' : 'Disabled', ok: settings.twoFactor },
              { label: 'Auto Logout', value: settings.autoLogout ? 'Enabled' : 'Disabled', ok: settings.autoLogout },
              { label: 'Tab Blur', value: settings.tabBlur ? 'Enabled' : 'Disabled', ok: settings.tabBlur },
              { label: 'Chart Animation', value: settings.chartAnimation ? 'Enabled' : 'Disabled', ok: settings.chartAnimation },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <span className="text-xs text-indigo-400 font-medium">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  {'ok' in item && (
                    <div className={`w-2 h-2 rounded-full ${item.ok ? 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50' : 'bg-gray-500'}`} />
                  )}
                  <p className="text-sm font-semibold text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── System Information ── */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-4">System Information</h3>
          <div className="grid grid-cols-2 gap-5">
            {[
              { label: 'Version', value: 'SynThera v2.4.1' },
              { label: 'Environment', value: 'Production' },
              { label: 'Last Sync', value: new Date().toLocaleString() },
              { label: 'Data Status', value: 'Active', pulse: true },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <span className="text-sm text-indigo-300">{item.label}</span>
                <div className="flex items-center gap-2">
                  {item.pulse && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />}
                  <p className="text-base font-semibold text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

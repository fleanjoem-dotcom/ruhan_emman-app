import { useEffect, useRef, Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import LandingPage from '@/components/LandingPage';
import LoginView from '@/components/LoginView';
import RegisterView from '@/components/RegisterView';
import AdminLoginView from '@/components/AdminLoginView';
import DashboardLayout from '@/components/DashboardLayout';
import { useSettings, getSessionTimeoutMs } from '@/hooks/useSettings';
import { playAlertSound } from '@/utils/alertSound';
import { Toaster } from '@/components/ui/sonner';
import './App.css';

// Error Boundary Component
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', fontFamily: 'monospace' }}>
          <h1 style={{ color: 'red' }}>Something went wrong</h1>
          <pre style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
            {this.state.error?.toString()}
            {'\n\n'}
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

// ── Real Settings Effects ─────────────────────────────────────────────────────
// Runs globally so every effect is always active once authenticated.
function SettingsEffects() {
  const settings = useSettings();
  const { state, logout } = useApp();
  const prevAlertLen = useRef(state.alerts.length);
  const sessionWarned = useRef(false);

  // ── 1. Font Size ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('sf-small', 'sf-medium', 'sf-large');
    root.classList.add(`sf-${settings.fontSize}`);
  }, [settings.fontSize]);

  // ── 2. High Contrast ──────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('sf-high-contrast', settings.highContrast);
  }, [settings.highContrast]);

  // ── 3. Chart / UI Animation ───────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('sf-no-animation', !settings.chartAnimation);
  }, [settings.chartAnimation]);

  // ── 4. Tab Blur (HIPAA – content hidden when user switches tabs) ──────────────
  useEffect(() => {
    if (!settings.tabBlur || !state.isAuthenticated) {
      document.body.classList.remove('sf-tab-blur');
      return;
    }

    const handleVisibility = () => {
      document.body.classList.toggle('sf-tab-blur', document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.body.classList.remove('sf-tab-blur');
    };
  }, [settings.tabBlur, state.isAuthenticated]);

  // ── 5. Screenshot / Print Prevention ─────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('sf-no-screenshot', settings.screenshotPrevention && state.isAuthenticated);

    if (!settings.screenshotPrevention || !state.isAuthenticated) return;

    const block = (e: KeyboardEvent) => {
      // PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        e.stopImmediatePropagation();
        try { navigator.clipboard?.writeText('Screenshot blocked by SynThera Security.'); } catch {}
        alert('⚠️ Screenshots are disabled by your organisation\'s security policy.');
      }
      // Ctrl+P / Cmd+P (print)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
      }
    };

    document.addEventListener('keydown', block, true);
    return () => {
      document.removeEventListener('keydown', block, true);
      document.documentElement.classList.remove('sf-no-screenshot');
    };
  }, [settings.screenshotPrevention, state.isAuthenticated]);

  // ── 6. Dynamic Session Timeout ────────────────────────────────────────────────
  useEffect(() => {
    if (!state.isAuthenticated) return;
    sessionWarned.current = false;

    const interval = setInterval(() => {
      const elapsed = Date.now() - state.lastActivity;
      const timeout = getSessionTimeoutMs();
      const warningAt = timeout - 60_000; // 1 min warning

      if (elapsed > timeout) {
        if (settings.autoLogout) {
          logout();
        } else if (!sessionWarned.current) {
          // autoLogout OFF — warn but keep session alive
          sessionWarned.current = true;
          alert('⚠️ Your session has been idle. Please interact with the application to stay logged in.');
        }
      } else if (elapsed > warningAt && !sessionWarned.current) {
        // Approaching timeout — show 1-minute warning
        sessionWarned.current = true;
        playAlertSound('info');
        console.info('[SynThera] Session expiring in ~1 minute due to inactivity.');
      }
    }, 30_000); // check every 30s

    return () => clearInterval(interval);
  }, [state.isAuthenticated, state.lastActivity, settings.autoLogout, logout]);

  // ── 7. Alert Sounds (Critical / High Priority) ────────────────────────────────
  useEffect(() => {
    const current = state.alerts.length;
    const prev = prevAlertLen.current;

    if (current > prev && state.isAuthenticated) {
      // New alert(s) came in
      const newest = state.alerts[0];
      if (newest && !newest.resolved && !newest.acknowledged) {
        const lv = newest.level ?? 'low';

        if (lv === 'critical' && settings.criticalAlerts === 'push_sound') {
          playAlertSound('critical');
        } else if (lv === 'critical' && settings.criticalAlerts === 'push') {
          playAlertSound('high');
        } else if (lv === 'high' && settings.highPriority !== 'none') {
          playAlertSound('high');
        } else if (lv === 'low') {
          playAlertSound('info');
        }
      }
    }

    prevAlertLen.current = current;
  }, [state.alerts.length, state.isAuthenticated, settings.criticalAlerts, settings.highPriority]);

  return null; // pure side-effects, no UI
}

// ── App Router ────────────────────────────────────────────────────────────────
function AppContent() {
  const { state } = useApp();

  // Landing page — shown before authentication
  if (state.currentView === 'landing') return <LandingPage />;

  if (!state.isAuthenticated) {
    if (state.currentView === 'register')   return <RegisterView />;
    if (state.currentView === 'adminLogin') return <AdminLoginView />;
    return <LoginView />;
  }

  return (
    <>
      <SettingsEffects />
      <DashboardLayout />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
        <Toaster position="top-right" richColors />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;

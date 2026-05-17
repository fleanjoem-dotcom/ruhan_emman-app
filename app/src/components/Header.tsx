import { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  Bell,
  ChevronDown,
  Menu,
  LogOut,
  Shield,
  Clock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getRoleTheme } from '@/utils/roleTheme';
import { toast } from 'sonner';

export default function Header() {
  const { state, dispatch, logout, getActiveAlerts, getAllUsers } = useApp();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const activeAlerts = getActiveAlerts();
  const unacknowledgedAlerts = activeAlerts.filter((a) => !a.acknowledged);
  const theme = getRoleTheme(state.currentUser?.roleCode);

  // For admins, get online users instead of alerts
  const isAdmin = state.currentUser?.roleCode === '01';
  const isPharmacist = state.currentUser?.roleCode === '04';
  
  const allUsers = isAdmin ? getAllUsers() : [];
  const onlineUsers = isAdmin ? allUsers.filter(user => {
    // Exclude the current admin from the online users list
    if (user.id === state.currentUser?.id) return false;
    return user.isOnline && user.lastActivity && (Date.now() - user.lastActivity < 5 * 60 * 1000); // 5 minutes
  }) : [];

  // Pharmacist notifications: unread medication orders that are NOT pending (already sent)
  const pharmacistNotifications = isPharmacist 
    ? state.notifications.filter(n => !n.read && n.type === 'medication-order' && !n.pending)
    : [];

  const notificationCount = isAdmin 
    ? onlineUsers.length 
    : isPharmacist 
    ? pharmacistNotifications.length 
    : unacknowledgedAlerts.length;

  // Handle online/offline toggle with notification feedback
  const handleToggleOnline = () => {
    const goingOnline = !state.online;
    const pendingCount = state.notifications.filter(n => n.pending).length;
    
    dispatch({ type: 'TOGGLE_ONLINE' });
    
    if (goingOnline && pendingCount > 0) {
      toast.success('Back Online!', {
        description: `${pendingCount} pending notification${pendingCount > 1 ? 's' : ''} sent to pharmacy.`,
        duration: 4000,
      });
    } else if (goingOnline) {
      toast.success('You are now online', {
        duration: 2000,
      });
    } else {
      toast.info('You are now offline', {
        description: 'Orders will be queued until you reconnect.',
        duration: 3000,
      });
    }
  };



  return (
    <header className={`h-16 bg-gray-900/95 backdrop-blur-xl border-b ${theme.border} flex items-center px-4 sticky top-0 z-40 shadow-lg shadow-black/30`}>
      <div className="flex items-center gap-3">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5 text-gray-300" />
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_VIEW', view: 'dashboard' })}
          className="flex items-center gap-2.5"
        >
          <img 
            src="/synthera-logo.png" 
            alt="SynThera Logo" 
            className="h-8 w-auto object-contain"
          />
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-white leading-tight">SynThera</h1>
            <p className={`text-[10px] ${theme.text} -mt-0.5`}>Healthcare Solutions</p>
          </div>
        </button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {/* Online/Offline Toggle */}
        <button
          onClick={handleToggleOnline}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            state.online
              ? `${theme.bgFaint} ${theme.text} hover:bg-white/10`
              : 'bg-white/5 text-gray-400 hover:bg-white/10'
          }`}
        >
          {state.online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{state.online ? 'Online' : 'Offline'}</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Bell className={`w-5 h-5 ${theme.text}`} />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {notificationCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
              <div className={`absolute right-0 top-full mt-2 w-80 bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-xl border ${theme.border} z-50 overflow-hidden`}>
                <div className={`px-4 py-3 border-b ${theme.border} flex items-center justify-between`}>
                  <h3 className="font-semibold text-sm text-white">
                    {isAdmin ? 'Active Users' : 'Notifications'}
                  </h3>
                  {!isAdmin && (
                    <button
                      onClick={() => {
                        dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                        dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'alerts' });
                        setShowNotifications(false);
                      }}
                      className={`text-xs ${theme.text} hover:text-white`}
                    >
                      View all
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {isAdmin ? (
                    // Admin view: Show online users
                    onlineUsers.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-gray-400">
                        No users online
                      </div>
                    ) : (
                      onlineUsers.map((user) => (
                        <div
                          key={user.id}
                          className="px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-10 h-10 rounded-full object-cover ring-2 ring-green-500/40"
                              />
                              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {user.name}
                              </p>
                              <p className="text-xs text-gray-400 truncate">{user.role}</p>
                              <p className="text-[10px] text-green-400 font-medium">
                                {user.id === state.currentUser?.id ? 'You' : 'Online'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )
                  ) : isPharmacist ? (
                    // Pharmacist view: Show medication order notifications
                    pharmacistNotifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-gray-400">
                        No pending medication orders
                      </div>
                    ) : (
                      pharmacistNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer bg-amber-500/5 border-l-2 border-l-amber-500/50"
                          onClick={() => {
                            if (notif.relatedPatientId) {
                              dispatch({ type: 'SELECT_PATIENT', patientId: notif.relatedPatientId });
                              dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                              dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' });
                              dispatch({ type: 'MARK_NOTIFICATION_READ', notificationId: notif.id });
                              setShowNotifications(false);
                            }
                          }}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0 bg-amber-500 animate-pulse" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-white truncate">{notif.title}</p>
                              <p className="text-xs text-gray-400">{notif.message}</p>
                              <p className="text-[10px] text-amber-400 mt-0.5 font-semibold">
                                {notif.actionRequired ? '⚠ Action Required' : 'New Order'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )
                  ) : (
                    // Non-admin, non-pharmacist view: Show alerts
                    activeAlerts.length === 0 ? (
                      <div className="px-4 py-6 text-center text-sm text-gray-400">
                        No active alerts
                      </div>
                    ) : (
                      activeAlerts.slice(0, 5).map((alert) => (
                        <div
                          key={alert.id}
                          className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${
                            !alert.acknowledged ? 'bg-red-500/5 border-l-2 border-l-red-500/50' : ''
                          }`}
                          onClick={() => {
                            dispatch({ type: 'SELECT_PATIENT', patientId: alert.patientId });
                            dispatch({ type: 'SET_VIEW', view: 'dashboard' });
                            dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'alerts' });
                            setShowNotifications(false);
                          }}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                                alert.level === 'critical' ? 'bg-red-500 animate-pulse'
                                : alert.level === 'high'   ? 'bg-orange-500'
                                : alert.level === 'moderate' ? 'bg-yellow-500'
                                : 'bg-blue-500'
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-white truncate">{alert.type}</p>
                              <p className="text-xs text-gray-400 truncate">{alert.message}</p>
                              <p className="text-[10px] text-gray-500 mt-0.5">{alert.patientName}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            <img
              src={state.currentUser?.avatar}
              alt={state.currentUser?.name}
              className={`w-8 h-8 rounded-full object-cover ring-2 ${theme.ring}`}
            />
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-white leading-tight">{state.currentUser?.name}</p>
              <p className={`text-[10px] ${theme.text}`}>{state.currentUser?.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>

          {showProfile && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />
              <div className={`absolute right-0 top-full mt-2 w-64 bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-xl border ${theme.border} z-50 overflow-hidden`}>
                <div className={`px-4 py-3 border-b ${theme.border}`}>
                  <p className="font-semibold text-sm text-white">{state.currentUser?.name}</p>
                  <p className="text-xs text-gray-400">{state.currentUser?.email}</p>
                  <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${theme.badge}`}>
                    {state.currentUser?.role}
                  </span>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      dispatch({ type: 'SET_VIEW', view: 'settings' });
                      setShowProfile(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors`}
                  >
                    <Shield className={`w-4 h-4 ${theme.text}`} />
                    Account Settings
                  </button>
                  <button className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 transition-colors`}>
                    <Clock className={`w-4 h-4 ${theme.text}`} />
                    Idle: {Math.floor((Date.now() - state.lastActivity) / 60000)}m ago
                  </button>
                </div>
                <div className={`border-t ${theme.border} py-1`}>
                  <button
                    onClick={() => {
                      setShowLogoutModal(true);
                      setShowProfile(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="relative bg-gradient-to-br from-gray-900 via-red-900/50 to-gray-900 border border-red-500/50 rounded-3xl p-8 w-full max-w-md shadow-2xl shadow-red-500/30 my-auto">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl">
              <div className="absolute top-1/4 right-1/4 w-48 h-48 bg-red-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>

            <div className="relative">
              {/* Icon */}
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl shadow-lg shadow-red-500/50">
                  <LogOut className="w-8 h-8 text-white" />
                </div>
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-white text-center mb-3">
                Sign Out?
              </h3>

              {/* Message */}
              <p className="text-gray-300 text-center mb-8">
                Are you sure you want to sign out of your account? Any unsaved changes will be lost.
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    logout();
                    setShowLogoutModal(false);
                  }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-red-500/30 hover:shadow-red-500/50"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

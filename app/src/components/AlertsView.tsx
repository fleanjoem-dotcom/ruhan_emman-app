import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle, X, Clock, User, Filter } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { AlertLevel } from '@/types';

export default function AlertsView() {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = React.useState<AlertLevel | 'all'>('all');

  const activeAlerts = state.alerts.filter((a) => !a.resolved);
  const filteredAlerts = filter === 'all' ? activeAlerts : activeAlerts.filter((a) => a.level === filter);

  const getAlertIcon = (level: AlertLevel) => {
    switch (level) {
      case 'critical':
        return (
          <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-4 h-4 text-red-400" />
          </div>
        );
      case 'high':
        return (
          <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
          </div>
        );
      case 'moderate':
        return (
          <div className="w-8 h-8 rounded-full bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-yellow-400" />
          </div>
        );
      case 'low':
        return (
          <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0">
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
        );
    }
  };

  const getAlertBorder = (level: AlertLevel) => {
    switch (level) {
      case 'critical': return 'border-l-4 border-l-red-500 border-red-500/30';
      case 'high':     return 'border-l-4 border-l-orange-500 border-orange-500/20';
      case 'moderate': return 'border-l-4 border-l-yellow-500 border-yellow-500/20';
      case 'low':      return 'border-l-4 border-l-blue-500 border-blue-500/20';
    }
  };

  const getAlertLabel = (level: AlertLevel) => {
    switch (level) {
      case 'critical': return 'Critical Condition';
      case 'high':     return 'High Priority';
      case 'moderate': return 'Moderate Concern';
      case 'low':      return 'Delayed/Missed';
    }
  };

  const getAlertBadge = (level: AlertLevel) => {
    switch (level) {
      case 'critical': return 'bg-red-500/20 text-red-300 border border-red-500/30';
      case 'high':     return 'bg-orange-500/20 text-orange-300 border border-orange-500/30';
      case 'moderate': return 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30';
      case 'low':      return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
    }
  };

  const getSummaryColors = (level: AlertLevel) => {
    switch (level) {
      case 'critical': return { card: 'border-red-500/30',    text: 'text-red-300',    bg: 'bg-red-500/10'    };
      case 'high':     return { card: 'border-orange-500/30', text: 'text-orange-300', bg: 'bg-orange-500/10' };
      case 'moderate': return { card: 'border-yellow-500/30', text: 'text-yellow-300', bg: 'bg-yellow-500/10' };
      case 'low':      return { card: 'border-blue-500/30',   text: 'text-blue-300',   bg: 'bg-blue-500/10'   };
    }
  };

  const handleAcknowledge = (alertId: string) => {
    dispatch({ type: 'ACKNOWLEDGE_ALERT', alertId });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || '',
        userName: state.currentUser?.name || '',
        action: 'ALERT_ACKNOWLEDGED',
        resource: alertId,
        timestamp: Date.now(),
      },
    });
  };

  const handleResolve = (alertId: string) => {
    dispatch({ type: 'RESOLVE_ALERT', alertId });
    dispatch({
      type: 'ADD_AUDIT_LOG',
      log: {
        id: `LOG-${Date.now()}`,
        userId: state.currentUser?.id || '',
        userName: state.currentUser?.name || '',
        action: 'ALERT_RESOLVED',
        resource: alertId,
        timestamp: Date.now(),
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Alert Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['critical', 'high', 'moderate', 'low'] as AlertLevel[]).map((level) => {
          const count = activeAlerts.filter((a) => a.level === level).length;
          const colors = getSummaryColors(level);
          return (
            <button
              key={level}
              onClick={() => setFilter(filter === level ? 'all' : level)}
              className={`rounded-xl border p-4 text-left transition-all hover:shadow-lg backdrop-blur-xl ${colors.bg} ${colors.card} ${
                filter === level ? 'ring-2 ring-purple-500 scale-[1.02]' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                {getAlertIcon(level)}
                <span className="text-2xl font-bold text-white">{count}</span>
              </div>
              <p className={`text-xs font-semibold ${colors.text}`}>{getAlertLabel(level)}</p>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === 'all'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
            }`}
          >
            All ({activeAlerts.length})
          </button>
          {(['critical', 'high', 'moderate', 'low'] as AlertLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === level
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                  : 'bg-white/10 text-gray-400 hover:bg-white/20 hover:text-white'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)} ({activeAlerts.filter((a) => a.level === level).length})
            </button>
          ))}
        </div>
      </div>

      {/* Alert Cards */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-12 text-center">
          <div className="relative inline-block mb-4">
            <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
            <CheckCircle className="relative w-12 h-12 text-green-400 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">All Clear</h3>
          <p className="text-sm text-gray-400">No active alerts matching the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white/5 backdrop-blur-xl rounded-xl border shadow-sm transition-all hover:bg-white/10 p-4 ${getAlertBorder(alert.level)}`}
            >
              <div className="flex items-start gap-3">
                {getAlertIcon(alert.level)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="text-sm font-semibold text-white">{alert.type}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getAlertBadge(alert.level)}`}>
                      {getAlertLabel(alert.level)}
                    </span>
                    {alert.acknowledged && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/10 text-gray-400 border border-white/20">
                        Acknowledged
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 mb-2">{alert.message}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {alert.patientName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                    {alert.value && (
                      <span className="font-medium text-gray-300">
                        Value: {alert.value}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!alert.acknowledged && (
                    <button
                      onClick={() => handleAcknowledge(alert.id)}
                      className="p-1.5 hover:bg-blue-500/20 text-blue-400 rounded-lg transition-colors"
                      title="Acknowledge"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="p-1.5 hover:bg-green-500/20 text-green-400 rounded-lg transition-colors"
                    title="Resolve"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

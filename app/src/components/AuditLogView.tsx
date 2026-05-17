import { useState } from 'react';
import { FileText, Search, Filter, Shield, User, Activity } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function AuditLogView() {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('all');

  const filteredLogs = state.auditLogs.filter((log) => {
    const matchesSearch =
      search === '' ||
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.resource.toLowerCase().includes(search.toLowerCase());
    const matchesAction = filterAction === 'all' || log.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const actionTypes = ['all', ...Array.from(new Set(state.auditLogs.map((l) => l.action)))];

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return <Shield className="w-4 h-4 text-green-400" />;
      case 'LOGOUT':
        return <Shield className="w-4 h-4 text-gray-400" />;
      case 'VITALS_RECORDED':
        return <Activity className="w-4 h-4 text-blue-400" />;
      case 'MEDICATION_ADMINISTERED':
        return <Activity className="w-4 h-4 text-purple-400" />;
      case 'ALERT_ACKNOWLEDGED':
        return <Shield className="w-4 h-4 text-orange-400" />;
      default:
        return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'LOGIN':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'LOGOUT':
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
      case 'VITALS_RECORDED':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'MEDICATION_ADMINISTERED':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'ALERT_ACKNOWLEDGED':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 relative overflow-hidden p-6">
      {/* Animated Medical Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* Header */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-xl opacity-50 animate-pulse" />
              <div className="relative bg-gradient-to-br from-blue-600 to-purple-600 p-4 rounded-2xl shadow-2xl">
                <FileText className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Audit Log</h2>
              <p className="text-blue-300 mt-1">Track all user activity and system events</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by user, action, or resource..."
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400" />
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="pl-12 pr-8 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
              >
                {actionTypes.map((action) => (
                  <option key={action} value={action} className="bg-gray-900">
                    {action === 'all' ? 'All Actions' : action.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Log Table */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300 uppercase tracking-wider">
                    Resource
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-blue-300 uppercase tracking-wider">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-6 py-4 text-sm text-gray-300 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-medium text-white">{log.userName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getActionBadge(log.action)}`}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 font-medium">{log.resource}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{log.details || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredLogs.length === 0 && (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No audit logs match the selected filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

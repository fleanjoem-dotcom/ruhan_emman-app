import { useState } from 'react';
import {
  Pill,
  Clock,
  User,
  Stethoscope,
  Package,
  AlertCircle,
  CheckCircle2,
  Search,
  Filter,
  Calendar,
  Activity,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Patient, Medication } from '@/types';

export default function PharmacistDashboard() {
  const { state, dispatch, getAccessiblePatients } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<'all' | 'urgent' | 'routine'>('all');

  const patients = getAccessiblePatients();
  const selectedPatient = patients.find(p => p.id === state.selectedPatientId);

  // Get all pending medication orders across all patients
  const allPendingOrders = patients.flatMap(patient =>
    patient.medications
      .filter(med => med.status === 'ordered')
      .map(med => ({
        ...med,
        patient,
        isUrgent: patient.status === 'Critical' || patient.status === 'At Risk',
      }))
  );

  // Filter orders
  const filteredOrders = allPendingOrders.filter(order => {
    const matchesSearch = 
      order.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.patient.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPriority = 
      filterPriority === 'all' ||
      (filterPriority === 'urgent' && order.isUrgent) ||
      (filterPriority === 'routine' && !order.isUrgent);
    
    return matchesSearch && matchesPriority;
  });

  const stats = {
    total: allPendingOrders.length,
    urgent: allPendingOrders.filter(o => o.isUrgent).length,
    routine: allPendingOrders.filter(o => !o.isUrgent).length,
    verified: patients.reduce((sum, p) => sum + p.medications.filter(m => m.status === 'verified').length, 0),
  };

  const handleVerifyOrder = (patientId: string, medicationId: string) => {
    dispatch({ type: 'SELECT_PATIENT', patientId });
    dispatch({ type: 'SET_VIEW', view: 'dashboard' });
    dispatch({ type: 'SET_DASHBOARD_TAB', tab: 'medications' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 p-6">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl blur-xl opacity-60 animate-pulse" />
              <div className="relative p-4 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl shadow-2xl">
                <Pill className="w-8 h-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                Pharmacy Dashboard
                <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
              </h1>
              <p className="text-amber-300 text-sm mt-1">Medication Order Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{new Date().toLocaleString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric', 
              hour: '2-digit', 
              minute: '2-digit' 
            })}</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <Package className="w-5 h-5 text-amber-400" />
                <span className="text-3xl font-bold text-white">{stats.total}</span>
              </div>
              <p className="text-amber-300 text-sm font-semibold">Pending Orders</p>
              <p className="text-amber-400/60 text-xs mt-1">Awaiting verification</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-500/20 to-orange-500/20 backdrop-blur-xl border border-red-500/30 rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <AlertCircle className="w-5 h-5 text-red-400 animate-pulse" />
                <span className="text-3xl font-bold text-white">{stats.urgent}</span>
              </div>
              <p className="text-red-300 text-sm font-semibold">Urgent Orders</p>
              <p className="text-red-400/60 text-xs mt-1">Critical patients</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-5 h-5 text-blue-400" />
                <span className="text-3xl font-bold text-white">{stats.routine}</span>
              </div>
              <p className="text-blue-300 text-sm font-semibold">Routine Orders</p>
              <p className="text-blue-400/60 text-xs mt-1">Standard priority</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl border border-green-500/30 rounded-2xl p-6 relative overflow-hidden group hover:scale-105 transition-transform">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span className="text-3xl font-bold text-white">{stats.verified}</span>
              </div>
              <p className="text-green-300 text-sm font-semibold">Verified Today</p>
              <p className="text-green-400/60 text-xs mt-1">Ready for dispensing</p>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by medication or patient name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'urgent', 'routine'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setFilterPriority(filter)}
                  className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                    filterPriority === filter
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30'
                      : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }`}
                >
                  {filter === 'all' && `All (${stats.total})`}
                  {filter === 'urgent' && `Urgent (${stats.urgent})`}
                  {filter === 'routine' && `Routine (${stats.routine})`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
              <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-white font-semibold text-lg mb-2">No Pending Orders</p>
              <p className="text-gray-400 text-sm">All medication orders have been processed</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div
                key={`${order.patient.id}-${order.id}`}
                className={`bg-gradient-to-br backdrop-blur-xl border rounded-2xl p-6 relative overflow-hidden group hover:scale-[1.02] transition-all cursor-pointer ${
                  order.isUrgent
                    ? 'from-red-500/10 to-orange-500/10 border-red-500/30 shadow-lg shadow-red-500/20'
                    : 'from-white/5 to-white/10 border-white/10'
                }`}
                onClick={() => handleVerifyOrder(order.patient.id, order.id)}
              >
                {/* Urgent Badge */}
                {order.isUrgent && (
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1 animate-pulse shadow-lg shadow-red-500/50">
                      <AlertCircle className="w-3 h-3" />
                      URGENT
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Patient Info */}
                  <div className="lg:col-span-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider">Patient</p>
                        <p className="text-white font-bold text-lg">{order.patient.name}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-300">
                        <span className="text-gray-500">ID:</span>
                        <span className="font-mono">{order.patient.id}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <span className="text-gray-500">Age:</span>
                        <span>{order.patient.age}y · {order.patient.gender}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <span className="text-gray-500">Unit:</span>
                        <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded text-xs font-semibold">
                          {order.patient.unit || order.patient.ward}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-300">
                        <span className="text-gray-500">Status:</span>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                          order.patient.status === 'Critical' ? 'bg-red-500/20 text-red-300' :
                          order.patient.status === 'At Risk' ? 'bg-orange-500/20 text-orange-300' :
                          'bg-green-500/20 text-green-300'
                        }`}>
                          {order.patient.status}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <p className="text-xs text-gray-500 mb-1">Diagnosis</p>
                        <p className="text-gray-300 text-sm">{order.patient.diagnosis}</p>
                      </div>
                      {order.patient.allergies.length > 0 && (
                        <div className="pt-2 border-t border-white/10">
                          <p className="text-xs text-red-400 font-semibold mb-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            ALLERGIES
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {order.patient.allergies.map((allergy, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-red-500/20 text-red-300 rounded text-xs font-semibold">
                                {allergy}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Medication Details */}
                  <div className="lg:col-span-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl">
                        <Pill className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider">Medication Order</p>
                        <p className="text-white font-bold text-lg">{order.name}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-gray-500 mb-1">Dosage</p>
                          <p className="text-white font-semibold">{order.dosage}</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-gray-500 mb-1">Route</p>
                          <p className="text-white font-semibold">{order.route}</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-gray-500 mb-1">Frequency</p>
                          <p className="text-white font-semibold">{order.frequency}</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-gray-500 mb-1">Schedule</p>
                          <p className="text-white font-semibold">{order.scheduledTime || 'As needed'}</p>
                        </div>
                      </div>
                      {order.notes && (
                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                          <p className="text-xs text-amber-400 font-semibold mb-1">Special Instructions</p>
                          <p className="text-amber-200 text-sm">{order.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Prescriber Info & Actions */}
                  <div className="lg:col-span-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
                        <Stethoscope className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 uppercase tracking-wider">Prescribed By</p>
                        <p className="text-white font-bold text-lg">{order.orderedBy || order.prescribedBy}</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-white/5 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-gray-300 text-sm mb-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-500">Ordered:</span>
                        </div>
                        <p className="text-white font-semibold">{order.orderedTime || 'Recently'}</p>
                      </div>

                      {/* Action Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVerifyOrder(order.patient.id, order.id);
                        }}
                        className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 flex items-center justify-center gap-2"
                      >
                        <Package className="w-5 h-5" />
                        Verify & Dispense
                      </button>

                      <p className="text-xs text-center text-gray-500">
                        Click to open full medication details
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

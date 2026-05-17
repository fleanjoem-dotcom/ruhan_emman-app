import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Edit, Trash2, Search, Shield, X, Loader2, CheckCircle2, Circle, AlertTriangle, Ban } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/context/AppContext';
import { units } from '@/data/mockData';
import type { User } from '@/types';

export default function AdminPortal() {
  const { getAllUsers, createUserAsAdmin, updateUser, deleteUser, isAdmin, state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [, forceUpdate] = useState({});
  const [showAllUsers, setShowAllUsers] = useState(false); // New state for view toggle
  // Delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete]     = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading]   = useState(false);
  const [deleteSuccess, setDeleteSuccess]   = useState(false);

  // Form state for create/edit
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    unit: '',
    assignedWard: '',
    assignedPhysicianId: '',
    assignedPhysicianName: '',
  });

  // Force re-render every 5 seconds to update online status
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate({});
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!isAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 p-6">
        <Card className="bg-red-500/10 border-red-500/30 max-w-md">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-red-400" />
              <div>
                <h3 className="text-lg font-semibold text-red-400">Access Denied</h3>
                <p className="text-sm text-red-300">You do not have permission to access the Admin Portal.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const users = getAllUsers();

  // Role categories config
  const roleCategories = [
    { key: 'all',           label: 'All Users',      color: 'text-white bg-white/10 border-white/20',                       count: users.length },
    { key: 'Administrator', label: 'Administrators',  color: 'text-purple-300 bg-purple-500/10 border-purple-500/30',        count: users.filter(u => u.role === 'Administrator').length },
    { key: 'Physician',     label: 'Physicians',      color: 'text-green-300  bg-green-500/10  border-green-500/30',         count: users.filter(u => u.role === 'Physician').length },
    { key: 'Nurse',         label: 'Nurses',          color: 'text-pink-300   bg-pink-500/10   border-pink-500/30',          count: users.filter(u => u.role === 'Nurse').length },
    { key: 'Pharmacist',    label: 'Pharmacists',     color: 'text-amber-300  bg-amber-500/10  border-amber-500/30',         count: users.filter(u => u.role === 'Pharmacist').length },
    { key: 'Patient',       label: 'Patients',        color: 'text-blue-300   bg-blue-500/10   border-blue-500/30',          count: users.filter(u => u.role === 'Patient').length },
  ];

  const filteredUsers = users
    .filter(user => roleFilter === 'all' || user.role === roleFilter)
    .filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const roleColors: Record<string, string> = {
    'Patient': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    'Administrator': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    'Physician': 'bg-green-500/10 text-green-400 border-green-500/30',
    'Nurse': 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    'Pharmacist': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  };

  const isUserOnline = (user: User) => {
    if (user.id === state.currentUser?.id) return true; // Current user is always online
    return user.isOnline && user.lastActivity && (Date.now() - user.lastActivity < 5 * 60 * 1000); // 5 minutes
  };

  const getLastSeenText = (user: User) => {
    if (user.id === state.currentUser?.id) return 'You';
    if (!user.lastActivity) return 'Never';
    
    const now = Date.now();
    const diff = now - user.lastActivity;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (isUserOnline(user)) return 'Online';
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const handleCreate = () => {
    setFormData({ name: '', email: '', password: '', role: '', unit: '', assignedWard: '', assignedPhysicianId: '', assignedPhysicianName: '' });
    setShowCreateModal(true);
    setMessage(null);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    // For patient-role users, pre-fill the current assigned physician if known
    const linkedPatient = state.patients.find(p => p.patientId === user.id);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role.toLowerCase(),
      unit: user.unit || linkedPatient?.unit || '',
      assignedWard: user.assignedWard || '',
      assignedPhysicianId:   linkedPatient?.assignedPhysician     || '',
      assignedPhysicianName: linkedPatient?.assignedPhysicianName || '',
    });
    setShowEditModal(true);
    setMessage(null);
  };

  const handleDelete = (user: User) => {
    // Open the custom confirmation modal instead of browser confirm()
    setUserToDelete(user);
    setDeleteSuccess(false);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    setDeleteLoading(true);
    const result = await deleteUser(userToDelete.id);
    setDeleteLoading(false);

    if (result.success) {
      setDeleteSuccess(true);
      // Show success state briefly then close
      setTimeout(() => {
        setShowDeleteModal(false);
        setUserToDelete(null);
        setDeleteSuccess(false);
        forceUpdate({});
        setMessage({ type: 'success', text: `${userToDelete.name}'s account has been permanently deleted.` });
        setTimeout(() => setMessage(null), 4000);
      }, 1200);
    } else {
      setShowDeleteModal(false);
      setMessage({ type: 'error', text: result.message });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await createUserAsAdmin({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      unit: formData.unit || undefined,
      assignedWard: formData.assignedWard || undefined,
      assignedPhysicianId:   formData.assignedPhysicianId   || undefined,
      assignedPhysicianName: formData.assignedPhysicianName || undefined,
    });

    setLoading(false);

    if (result.success) {
      setShowCreateModal(false);
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => setMessage(null), 3000);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setLoading(true);

    const updates: Partial<User> = {
      name: formData.name,
      email: formData.email,
      unit: formData.unit || undefined,
      assignedWard: formData.assignedWard || undefined,
    };

    const result = await updateUser(selectedUser.id, updates);

    // If editing a Patient-role user, also update the linked Patient record
    if (result.success && selectedUser.roleCode === '00') {
      const linkedPatient = state.patients.find(p => p.patientId === selectedUser.id);
      if (linkedPatient) {
        const patientUpdates: Partial<import('@/types').Patient> = {
          unit: formData.unit || linkedPatient.unit,
          ward: formData.unit || linkedPatient.ward,
        };
        // Update physician assignment if a new physician was selected
        if (formData.assignedPhysicianId) {
          patientUpdates.assignedPhysician     = formData.assignedPhysicianId;
          patientUpdates.assignedPhysicianName = formData.assignedPhysicianName;
        }
        dispatch({ type: 'UPDATE_PATIENT', patientId: linkedPatient.id, updates: patientUpdates });

        // Also update old physician's assignedPatients list (remove)
        if (linkedPatient.assignedPhysician && linkedPatient.assignedPhysician !== formData.assignedPhysicianId) {
          const oldPhysician = getAllUsers().find(u => u.id === linkedPatient.assignedPhysician);
          if (oldPhysician) {
            const cleaned = (oldPhysician.assignedPatients || []).filter(pid => pid !== linkedPatient.id);
            dispatch({ type: 'UPDATE_USER', userId: oldPhysician.id, updates: { assignedPatients: cleaned } });
          }
        }
        // Add to new physician's assignedPatients list
        if (formData.assignedPhysicianId && formData.assignedPhysicianId !== linkedPatient.assignedPhysician) {
          const newPhysician = getAllUsers().find(u => u.id === formData.assignedPhysicianId);
          if (newPhysician) {
            const updated = [...new Set([...(newPhysician.assignedPatients || []), linkedPatient.id])];
            dispatch({ type: 'UPDATE_USER', userId: newPhysician.id, updates: { assignedPatients: updated } });
          }
        }
      }
    }

    setLoading(false);

    if (result.success) {
      setShowEditModal(false);
      setMessage({ type: 'success', text: result.message });
      setTimeout(() => setMessage(null), 3000);
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Animated Medical Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Pulse Animation */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-pink-500/5 rounded-full blur-3xl" />
        
        {/* Medical Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        
        {/* Floating Medical Icons */}
        <div className="absolute top-10 left-10 text-purple-500/10 animate-pulse">
          <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
          </svg>
        </div>
        <div className="absolute bottom-20 right-32 text-blue-500/10 animate-pulse" style={{ animationDelay: '2s' }}>
          <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 p-6 space-y-6">
        {/* Header with Medical Theme */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-50 animate-pulse" />
                <div className="relative bg-gradient-to-br from-purple-600 to-pink-600 p-4 rounded-2xl shadow-2xl">
                  <Shield className="w-8 h-8 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white flex items-center gap-3">
                  Admin Management Portal
                  <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-sm font-normal text-purple-300">
                    MIS
                  </span>
                </h1>
                <p className="text-purple-300 mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  User Account Management System
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={handleCreate}
            className="group relative px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl transition-all shadow-lg hover:shadow-purple-500/50 hover:scale-105"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity" />
            <div className="relative flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              <span className="font-semibold">Create User</span>
            </div>
          </button>
        </div>

      {/* Success/Error Message */}
      {message && (
        <div className={`p-4 rounded-xl border backdrop-blur-xl ${
          message.type === 'success' 
            ? 'bg-green-500/10 border-green-500/30 shadow-lg shadow-green-500/20' 
            : 'bg-red-500/10 border-red-500/30 shadow-lg shadow-red-500/20'
        }`}>
          <div className="flex items-center gap-3">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            ) : (
              <X className="w-6 h-6 text-red-400" />
            )}
            <p className={`font-medium ${message.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
              {message.text}
            </p>
          </div>
        </div>
      )}

      {/* Role Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {roleCategories.map(cat => (
          <button
            key={cat.key}
            onClick={() => setRoleFilter(cat.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
              roleFilter === cat.key
                ? `${cat.color} shadow-lg scale-105`
                : 'text-purple-300/60 bg-white/5 border-white/10 hover:bg-white/10 hover:text-purple-200'
            }`}
          >
            {cat.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              roleFilter === cat.key ? 'bg-white/20' : 'bg-white/10'
            }`}>
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search Bar with Medical Theme */}
      <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl">
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table with Cinematic Design */}
      <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl overflow-hidden">
        <CardHeader className="border-b border-white/10 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <span>{
                roleFilter === 'all' ? 'All Users' : `${roleFilter}s`
              }</span>
              <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-full text-sm font-normal">
                {filteredUsers.length} {roleFilter === 'all' ? 'Total' : 'Found'}
              </span>
            </CardTitle>
            {filteredUsers.length > 10 && (
              <button
                onClick={() => setShowAllUsers(!showAllUsers)}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg transition-all shadow-lg hover:shadow-purple-500/50 text-sm font-semibold"
              >
                {showAllUsers ? 'Show Less' : `View All (${filteredUsers.length})`}
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">User</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">Email</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">Role</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">Unit/Ward</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">Status</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-purple-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(showAllUsers ? filteredUsers : filteredUsers.slice(0, 10)).map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-all group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-50 group-hover:opacity-75 transition-opacity" />
                          <img src={user.avatar} alt={user.name} className="relative w-12 h-12 rounded-full ring-2 ring-purple-500/30" />
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-gray-900 ${
                            isUserOnline(user) ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-gray-500'
                          }`} />
                        </div>
                        <div>
                          <p className="text-white font-semibold">{user.name}</p>
                          <p className="text-xs text-purple-300">{user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-300">{user.email}</td>
                    <td className="py-4 px-6">
                      <Badge className={`${roleColors[user.role]} border px-3 py-1 font-medium`}>
                        {user.role} ({user.roleCode})
                      </Badge>
                    </td>
                    <td className="py-4 px-6 text-gray-300">
                      {user.assignedWard ? `Ward: ${user.assignedWard}` : user.unit || '-'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <Circle className={`w-2.5 h-2.5 ${
                          isUserOnline(user) 
                            ? 'fill-green-500 text-green-500 animate-pulse' 
                            : 'fill-gray-500 text-gray-500'
                        }`} />
                        <span className={`text-sm font-medium ${
                          isUserOnline(user) ? 'text-green-400' : 'text-gray-400'
                        }`}>
                          {getLastSeenText(user)}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="p-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 hover:text-blue-300 rounded-lg transition-all"
                          title="Edit user"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {user.id !== state.currentUser?.id && (
                          <button
                            onClick={() => handleDelete(user)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 hover:text-red-300 rounded-lg transition-all"
                            title="Delete user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!showAllUsers && filteredUsers.length > 10 && (
            <div className="p-4 border-t border-white/10 bg-gradient-to-r from-purple-500/5 to-pink-500/5 text-center">
              <p className="text-purple-300 text-sm">
                Showing 10 of {filteredUsers.length} users. 
                <button
                  onClick={() => setShowAllUsers(true)}
                  className="ml-2 text-purple-400 hover:text-purple-300 font-semibold underline"
                >
                  View all {filteredUsers.length} users
                </button>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical-themed Footer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 backdrop-blur-xl border-purple-500/30 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-white mt-1">{users.length}</p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 backdrop-blur-xl border-green-500/30 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm font-medium">Online Now</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {users.filter(u => isUserOnline(u)).length}
                </p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-xl">
                <Circle className="w-6 h-6 text-green-400 fill-green-400 animate-pulse" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 backdrop-blur-xl border-blue-500/30 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-medium">Administrators</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {users.filter(u => u.roleCode === '01').length}
                </p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 backdrop-blur-xl border-pink-500/30 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-pink-300 text-sm font-medium">Medical Staff</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {users.filter(u => ['02', '03', '04'].includes(u.roleCode)).length}
                </p>
              </div>
              <div className="p-3 bg-pink-500/20 rounded-xl">
                <svg className="w-6 h-6 text-pink-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

      {/* Create User Modal - Cinematic Medical Design */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          {/* Animated Background for Modal */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative bg-gradient-to-br from-gray-900 via-purple-900/50 to-gray-900 border border-purple-500/30 rounded-3xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl shadow-purple-500/20 backdrop-blur-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-lg">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Create New User</h3>
                  <p className="text-sm text-purple-300">Add a new account to the system</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="p-2 hover:bg-white/10 rounded-lg transition-all text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="user@synthera.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Enter secure password"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                >
                  <option value="" className="bg-gray-900">Select role</option>
                  <option value="patient" className="bg-gray-900">Patient</option>
                  <option value="physician" className="bg-gray-900">Physician</option>
                  <option value="nurse" className="bg-gray-900">Nurse</option>
                  <option value="pharmacist" className="bg-gray-900">Pharmacist</option>
                </select>
              </div>

              {/* Unit assignment for Physician, Nurse (skip nurse \u2014 handled below), Pharmacist */}
              {formData.role && !['patient', 'nurse', 'administrator', 'pharmacist'].includes(formData.role) && (
                <div className="animate-in slide-in-from-top duration-300">
                  <label className="block text-sm font-semibold text-purple-300 mb-2">
                    Assigned Unit
                    <span className="ml-2 text-xs text-red-400 font-bold">* Required</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['ICU', 'ER', 'NICU', 'PICU'].map(u => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setFormData({ ...formData, unit: u, assignedWard: u })}
                        className={`px-3 py-3 rounded-xl border text-sm font-semibold transition-all ${
                          formData.unit === u
                            ? 'bg-purple-600/30 border-purple-500/60 text-purple-200 shadow-lg shadow-purple-500/20'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div>{u === 'ICU' ? '🏥' : u === 'ER' ? '🚨' : u === 'NICU' ? '👶' : '🫀'} {u}</div>
                        <div className="text-[9px] mt-0.5 opacity-70">
                          {u === 'ICU' ? 'Intensive Care' : u === 'ER' ? 'Emergency' : u === 'NICU' ? 'Neonatal' : 'Pediatric ICU'}
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-purple-400/70 mt-2">
                    Physician will only see patients in this unit
                  </p>
                </div>
              )}
              {/* Pharmacist gets all units \u2014 no unit selection needed */}
              {formData.role === 'pharmacist' && (
                <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl animate-in slide-in-from-top duration-300">
                  <span className="text-lg">💊</span>
                  <div>
                    <p className="text-sm font-semibold text-amber-300">Cross-Unit Access</p>
                    <p className="text-xs text-amber-400/80 mt-0.5">
                      Pharmacists receive medication orders from ALL units (ICU, ER, NICU, PICU) and can dispense to any patient.
                    </p>
                  </div>
                </div>
              )}


              {formData.role === 'patient' && (() => {
                // Filter physicians to only those in the selected patient unit
                const allPhysicians = getAllUsers().filter(u => u.roleCode === '02');
                const unitPhysicians = formData.unit
                  ? allPhysicians.filter(p => p.unit === formData.unit)
                  : allPhysicians;
                return (
                  <div className="space-y-4 animate-in slide-in-from-top duration-300">
                    {/* Unit selection with clinical labels */}
                    <div>
                      <label className="block text-sm font-semibold text-purple-300 mb-2">
                        Clinical Unit
                        <span className="ml-2 text-xs text-red-400 font-bold">* Required</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2 mb-2">
                        {['ICU', 'ER', 'NICU', 'PICU'].map(u => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => setFormData({ ...formData, unit: u, assignedPhysicianId: '', assignedPhysicianName: '' })}
                            className={`px-3 py-3 rounded-xl border text-sm font-semibold transition-all ${
                              formData.unit === u
                                ? 'bg-purple-600/30 border-purple-500/60 text-purple-200 shadow-lg shadow-purple-500/20'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <div className="text-base">
                              {u === 'ICU' ? '🏥' : u === 'ER' ? '🚨' : u === 'NICU' ? '👶' : '🫀'} {u}
                            </div>
                            <div className="text-[9px] mt-0.5 opacity-70">
                              {u === 'ICU' ? 'Intensive Care' : u === 'ER' ? 'Emergency' : u === 'NICU' ? 'Neonatal' : 'Pediatric ICU'}
                            </div>
                          </button>
                        ))}
                      </div>
                      <p className="text-xs text-purple-400/70">
                        Physicians and nurses assigned to this unit will see this patient
                      </p>
                    </div>

                    {/* Assign Physician — filtered to same unit */}
                    <div>
                      <label className="block text-sm font-semibold text-purple-300 mb-2">
                        Assign Physician
                        {formData.unit && unitPhysicians.length === 0 && (
                          <span className="ml-2 text-xs text-amber-400 font-normal">
                            (No {formData.unit} physicians yet)
                          </span>
                        )}
                        {!formData.unit && (
                          <span className="ml-2 text-xs text-gray-500 font-normal">Select a unit first</span>
                        )}
                      </label>
                      <select
                        value={formData.assignedPhysicianId}
                        onChange={(e) => {
                          const selected = unitPhysicians.find(p => p.id === e.target.value);
                          setFormData({
                            ...formData,
                            assignedPhysicianId: e.target.value,
                            assignedPhysicianName: selected?.name || '',
                          });
                        }}
                        disabled={!formData.unit}
                        className="w-full px-4 py-3 bg-white/10 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <option value="" className="bg-gray-900 text-gray-400">— Auto-assign from unit —</option>
                        {unitPhysicians.map(p => (
                          <option key={p.id} value={p.id} className="bg-gray-900 text-white">
                            Dr. {p.name} · {p.unit}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-purple-400/70 mt-1.5">
                        Patient will appear in this physician's {formData.unit || 'unit'} dashboard automatically
                      </p>
                    </div>
                  </div>
                );
              })()}

              {formData.role === 'nurse' && (
                <div className="animate-in slide-in-from-top duration-300">
                  <label className="block text-sm font-semibold text-purple-300 mb-2">
                    Assigned Unit
                    <span className="ml-2 text-xs text-red-400 font-bold">* Required</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['ICU', 'ER', 'NICU', 'PICU'].map(u => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setFormData({ ...formData, assignedWard: u, unit: u })}
                        className={`px-3 py-3 rounded-xl border text-sm font-semibold transition-all ${
                          formData.assignedWard === u || formData.unit === u
                            ? 'bg-purple-600/30 border-purple-500/60 text-purple-200'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div>{u === 'ICU' ? '🏥' : u === 'ER' ? '🚨' : u === 'NICU' ? '👶' : '🫀'} {u}</div>
                        <div className="text-[9px] mt-0.5 opacity-70">
                          {u === 'ICU' ? 'Intensive Care' : u === 'ER' ? 'Emergency' : u === 'NICU' ? 'Neonatal' : 'Pediatric ICU'}
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-purple-400/70 mt-2">
                    Nurse will see all patients admitted to this unit
                  </p>
                </div>
              )}

              {message && (
                <div className={`p-4 rounded-xl border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'} animate-in slide-in-from-top duration-300`}>
                  <p className="text-sm font-medium">{message.text}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 font-semibold shadow-lg hover:shadow-purple-500/50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      Create User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal - Cinematic Medical Design */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          {/* Animated Background for Modal */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative bg-gradient-to-br from-gray-900 via-blue-900/50 to-gray-900 border border-blue-500/30 rounded-3xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl shadow-blue-500/20 backdrop-blur-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg">
                  <Edit className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Edit User</h3>
                  <p className="text-sm text-blue-300">Update account information</p>
                </div>
              </div>
              <button 
                onClick={() => setShowEditModal(false)} 
                className="p-2 hover:bg-white/10 rounded-lg transition-all text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-blue-300 mb-2">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-blue-300 mb-2">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-blue-300 mb-2">Role</label>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedUser.role}
                    className="w-full px-4 py-3 bg-white/5 border border-blue-500/20 rounded-xl text-gray-400 cursor-not-allowed"
                    disabled
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 bg-blue-500/20 rounded text-xs text-blue-400 font-medium">
                    Locked
                  </div>
                </div>
                <p className="text-xs text-blue-400/70 mt-2 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Role cannot be changed after creation for security
                </p>
              </div>

              {selectedUser.roleCode !== '00' && (
                <div>
                  <label className="block text-sm font-semibold text-blue-300 mb-2">Unit</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-gray-900 text-gray-400">— Select Unit —</option>
                    {units.filter(u => u !== 'All Units').map(u => (
                      <option key={u} value={u} className="bg-gray-900 text-white">{u}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Patient-specific fields: Ward + Physician Reassignment */}
              {selectedUser.roleCode === '00' && (() => {
                const physicians = getAllUsers().filter(u => u.roleCode === '02');
                return (
                  <div className="space-y-4 animate-in slide-in-from-top duration-300 border border-blue-500/20 rounded-xl p-4 bg-blue-500/5">
                    <p className="text-xs font-semibold text-blue-300 uppercase tracking-widest">Patient Assignment</p>
                    {/* Ward/Unit */}
                    <div>
                      <label className="block text-sm font-semibold text-blue-300 mb-2">Ward / Unit</label>
                      <select
                        value={formData.unit}
                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                        className="w-full px-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none cursor-pointer"
                      >
                        <option value="" className="bg-gray-900 text-gray-400">— Select Unit —</option>
                        {units.filter(u => u !== 'All Units').map(u => (
                          <option key={u} value={u} className="bg-gray-900 text-white">{u}</option>
                        ))}
                      </select>
                      <p className="text-xs text-blue-400/70 mt-1.5">Nurses assigned to this ward will see this patient</p>
                    </div>
                    {/* Physician Reassignment */}
                    <div>
                      <label className="block text-sm font-semibold text-blue-300 mb-2">
                        Assigned Physician
                        {physicians.length === 0 && (
                          <span className="ml-2 text-xs text-amber-400 font-normal">(No physicians — create one first)</span>
                        )}
                      </label>
                      <select
                        value={formData.assignedPhysicianId}
                        onChange={(e) => {
                          const sel = physicians.find(p => p.id === e.target.value);
                          setFormData({ ...formData, assignedPhysicianId: e.target.value, assignedPhysicianName: sel?.name || '' });
                        }}
                        className="w-full px-4 py-3 bg-white/10 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none cursor-pointer"
                      >
                        <option value="" className="bg-gray-900 text-gray-400">— Unassigned —</option>
                        {physicians.map(p => (
                          <option key={p.id} value={p.id} className="bg-gray-900 text-white">
                            {p.name} ({p.unit || 'General'})
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-blue-400/70 mt-1.5">Patient will appear in the selected physician's dashboard</p>
                    </div>
                  </div>
                );
              })()}

              {message && (
                <div className={`p-4 rounded-xl border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'} animate-in slide-in-from-top duration-300`}>
                  <p className="text-sm font-medium">{message.text}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 font-semibold shadow-lg hover:shadow-blue-500/50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Update User
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ───────────────────────────────────────── */}
      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={() => !deleteLoading && setShowDeleteModal(false)}
          />

          {/* Modal Card */}
          <div className="relative w-full max-w-md bg-gradient-to-br from-gray-900 via-red-950/20 to-gray-900 border border-red-500/30 rounded-2xl shadow-2xl shadow-red-500/20 overflow-hidden">
            {/* Top red accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-orange-500" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/15 rounded-xl border border-red-500/30">
                  <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Delete Account</h2>
                  <p className="text-red-400 text-xs font-semibold uppercase tracking-wider">Permanent Action</p>
                </div>
              </div>
              {!deleteLoading && !deleteSuccess && (
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="px-6 pb-6 space-y-4">
              {deleteSuccess ? (
                /* Success State */
                <div className="flex flex-col items-center py-6 gap-3">
                  <div className="w-14 h-14 bg-green-500/15 rounded-full flex items-center justify-center border border-green-500/30">
                    <CheckCircle2 className="w-7 h-7 text-green-400" />
                  </div>
                  <p className="text-white font-bold text-lg">Account Deleted</p>
                  <p className="text-gray-400 text-sm text-center">
                    <span className="text-white font-semibold">{userToDelete.name}</span>'s account has been permanently removed. Their credentials are no longer valid.
                  </p>
                </div>
              ) : (
                <>
                  {/* User Info Card */}
                  <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl">
                    <img
                      src={userToDelete.avatar}
                      alt={userToDelete.name}
                      className="w-11 h-11 rounded-full border-2 border-red-500/40 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-white font-semibold text-sm truncate">{userToDelete.name}</p>
                      <p className="text-gray-400 text-xs truncate">{userToDelete.email}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-[10px] font-semibold">
                          {userToDelete.role}
                        </span>
                        {userToDelete.unit && (
                          <span className="px-2 py-0.5 bg-white/10 border border-white/10 rounded-full text-gray-300 text-[10px]">
                            {userToDelete.unit}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Warning Banner */}
                  <div className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-red-300 font-bold text-sm">This action is permanent and cannot be undone</p>
                      <p className="text-red-400/80 text-xs mt-1 leading-relaxed">
                        The following will happen immediately upon confirmation:
                      </p>
                    </div>
                  </div>

                  {/* Consequences */}
                  <ul className="space-y-2 pl-1">
                    {[
                      'All login access will be immediately revoked',
                      'Their email and password will no longer be accepted',
                      'Clinical assignments may need to be reassigned by a supervisor',
                      'Audit log entries are retained for compliance purposes',
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Ban className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-300 text-xs">{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(false)}
                      disabled={deleteLoading}
                      className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl transition-all border border-white/10 hover:border-white/20 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={confirmDelete}
                      disabled={deleteLoading}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {deleteLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4" />
                          Delete Permanently
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

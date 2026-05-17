import React, { useState } from 'react';
import { Loader2, ArrowLeft, CheckCircle2, Stethoscope, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function RegisterView() {
  const { register, dispatch, getAllUsers } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
  });
  const [selectedPhysicianId, setSelectedPhysicianId] = useState('');
  const [selectedPhysicianName, setSelectedPhysicianName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Get available physicians for patient to choose from
  const availablePhysicians = getAllUsers().filter(u => u.roleCode === '02');
  const isPatient = formData.role === 'patient';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    // Reset physician selection if role changes away from patient
    if (e.target.name === 'role' && e.target.value !== 'patient') {
      setSelectedPhysicianId('');
      setSelectedPhysicianName('');
    }
  };

  const handlePhysicianSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const physician = availablePhysicians.find(p => p.id === e.target.value);
    setSelectedPhysicianId(e.target.value);
    setSelectedPhysicianName(physician?.name ?? '');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword || !formData.role) {
      setError('All fields are required');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    // Patients must select a physician if any are available
    if (isPatient && availablePhysicians.length > 0 && !selectedPhysicianId) {
      setError('Please select your assigned physician');
      return;
    }

    setLoading(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      physicianId: isPatient ? selectedPhysicianId : undefined,
      physicianName: isPatient ? selectedPhysicianName : undefined,
    });
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => dispatch({ type: 'SET_VIEW', view: 'login' }), 2500);
    } else {
      setError(result.message);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        </div>
        <div className="relative z-10 w-full max-w-md px-6">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-8 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Registration Successful!</h3>
            <p className="text-gray-400 mb-2">Your account has been created.</p>
            {isPatient && selectedPhysicianName && (
              <p className="text-sm text-purple-300 mb-3">
                You are now linked to <span className="font-semibold text-white">{selectedPhysicianName}</span> as your physician.
              </p>
            )}
            <p className="text-sm text-gray-500">Redirecting to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 w-full max-w-md px-6 py-8">
        <div className="text-center mb-8">
          <img src="/synthera-logo.png" alt="SynThera Logo" className="w-32 h-auto object-contain brightness-0 invert mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white">SynThera</h1>
          <p className="text-purple-300 text-sm mt-2">Create Your Account</p>
        </div>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-8">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold text-white mb-1">Register</h3>
            <p className="text-gray-400 text-sm">Join the SynThera healthcare platform</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
              <input
                type="text" name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="e.g. Juan Dela Cruz" required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
              <input
                type="email" name="email" value={formData.email} onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="your.email@synthera.ph" required
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Role</label>
              <select
                name="role" value={formData.role} onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                required
              >
                <option value="" className="bg-gray-900">Select your role</option>
                <option value="patient" className="bg-gray-900">Patient</option>
                <option value="physician" className="bg-gray-900">Physician</option>
                <option value="nurse" className="bg-gray-900">Nurse</option>
                <option value="pharmacist" className="bg-gray-900">Pharmacist</option>
              </select>
            </div>

            {/* Physician Selection — only shown for Patient role */}
            {isPatient && (
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-sky-400" />
                  <span className="text-sm font-semibold text-sky-300">Select Your Physician</span>
                </div>

                {availablePhysicians.length === 0 ? (
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10">
                    <User className="w-4 h-4 text-gray-400" />
                    <p className="text-xs text-gray-400">
                      No physicians available yet. An administrator will assign your physician after registration.
                    </p>
                  </div>
                ) : (
                  <>
                    <select
                      value={selectedPhysicianId}
                      onChange={handlePhysicianSelect}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all text-sm"
                    >
                      <option value="" className="bg-gray-900">— Choose a physician —</option>
                      {availablePhysicians.map(p => (
                        <option key={p.id} value={p.id} className="bg-gray-900">
                          {p.name} {p.unit ? `· ${p.unit}` : ''}
                        </option>
                      ))}
                    </select>

                    {selectedPhysicianId && (
                      <div className="flex items-center gap-2 px-3 py-2 bg-sky-500/10 rounded-lg border border-sky-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <p className="text-xs text-sky-300">
                          Your health record will be linked to <span className="font-semibold">{selectedPhysicianName}</span>
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
              <input
                type="password" name="password" value={formData.password} onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="Minimum 6 characters" required
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
              <input
                type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                placeholder="Re-enter password" required
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2.5">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Creating Account...</>
              ) : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => dispatch({ type: 'SET_VIEW', view: 'login' })}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

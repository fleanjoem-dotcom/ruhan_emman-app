import React, { useState } from 'react';
import { Wifi, Loader2, Shield, ArrowRight, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function LoginView() {
  const { login, dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adminRedirect, setAdminRedirect] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setAdminRedirect(false);

    const result = await login(email, password, false);

    if (result.success) {
      // Handled by AppContext — view will switch automatically
    } else if (result.reason === 'admin-blocked') {
      setAdminRedirect(true);
    } else {
      setError('Invalid credentials. Please check your email and password.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12 max-w-6xl w-full px-6">
        {/* Left: Branding */}
        <div className="flex-1 text-center lg:text-left">
          <div className="flex flex-col items-center lg:items-start gap-4 mb-6">
            <img
              src="/synthera-logo.png"
              alt="SynThera Logo"
              className="w-64 h-auto object-contain brightness-0 invert"
            />
            <h1 className="text-5xl font-bold text-white tracking-tight">SynThera</h1>
            <div className="text-purple-300 text-base font-medium leading-relaxed">
              <p>ADVANCED MEDICAL SOLUTIONS</p>
              <p>INNOVATIVE HEALTHCARE</p>
            </div>
          </div>

          {/* Back to Landing */}
          <button
            onClick={() => dispatch({ type: 'SET_VIEW', view: 'landing' })}
            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors mt-2 lg:mt-0"
          >
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            Back to Home
          </button>
        </div>

        {/* Right: Login Card */}
        <div className="w-full max-w-md">
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl p-8">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white mb-1">Welcome back</h3>
              <p className="text-gray-400 text-sm">Sign in to your clinical dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="your.email@synthera.ph"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Enter your password"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2.5">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Admin redirect banner */}
              {adminRedirect && (
                <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-amber-300 text-sm font-semibold">Administrator Account Detected</p>
                      <p className="text-amber-400/80 text-xs mt-1 leading-relaxed">
                        Admin accounts cannot sign in here. Please use the dedicated <strong>Admin Portal</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'SET_VIEW', view: 'adminLogin' })}
                        className="mt-2.5 flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-lg text-amber-300 text-xs font-semibold transition-all"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Go to Admin Portal
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/10">
              <button
                onClick={() => dispatch({ type: 'SET_VIEW', view: 'adminLogin' })}
                className="w-full px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Admin Portal Access
              </button>
              <p className="text-xs text-gray-500 mt-2 text-center">For authorized system administrators only</p>
            </div>
          </div>

          {/* Status indicator */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Wifi className="w-3.5 h-3.5 text-green-500" />
            <span>System Online</span>
            <span className="text-gray-600 mx-1">|</span>
            <span>v2.4.1</span>
          </div>
        </div>
      </div>
    </div>
  );
}

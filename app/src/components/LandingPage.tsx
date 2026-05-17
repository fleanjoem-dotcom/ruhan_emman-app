import React, { useEffect, useRef, useState } from 'react';
import {
  Shield, Heart, FlaskConical, Pill,
  ChevronRight, ArrowRight, CheckCircle2, Stethoscope,
  Lock, Bell, BarChart3, Zap, Globe, Star, Clock, Eye, Activity
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

// ── Animated counter hook ─────────────────────────────────────────────────────
function useCountUp(target: number, duration = 2000, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return value;
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ value, label, suffix = '', inView }: { value: number; label: string; suffix?: string; inView: boolean }) {
  const count = useCountUp(value, 1800, inView);
  return (
    <div className="text-center">
      <p className="text-4xl md:text-5xl font-black text-white">
        {count.toLocaleString()}{suffix}
      </p>
      <p className="text-purple-300 text-sm font-medium mt-1">{label}</p>
    </div>
  );
}

// ── Feature Card ──────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) {
  return (
    <div className="group relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-1">
      <div className={`inline-flex p-3 rounded-xl ${color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

// ── Role Badge ────────────────────────────────────────────────────────────────
function RoleBadge({ role, color, desc, icon }: { role: string; color: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${color} backdrop-blur-sm`}>
      <div className="mt-0.5 flex-shrink-0">{icon}</div>
      <div>
        <p className="text-white font-semibold text-sm">{role}</p>
        <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { dispatch } = useApp();
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsInView, setStatsInView] = useState(false);

  // Intersection observer for stats animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsInView(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const goToLogin = () => dispatch({ type: 'SET_VIEW', view: 'login' });

  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden" style={{ background: 'linear-gradient(135deg, #030712 0%, #1e0a3c 40%, #0f172a 70%, #030712 100%)' }}>

      {/* ── Animated Background ──────────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div className="absolute -top-60 -right-60 w-[700px] h-[700px] rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(124,58,237,0.18)' }} />
        <div className="absolute -bottom-60 -left-60 w-[700px] h-[700px] rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(37,99,235,0.12)', animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl animate-pulse" style={{ background: 'rgba(219,39,119,0.06)', animationDelay: '4s' }} />
        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      {/* ── Navbar ───────────────────────────────────────────────────────────── */}
      <nav className="relative z-50 flex items-center justify-between px-6 md:px-16 py-5 border-b border-white/5 backdrop-blur-xl bg-black/20 sticky top-0">
        <div className="flex items-center gap-3">
          <img
            src="/synthera-logo.png"
            alt="SynThera"
            className="h-14 w-auto object-contain brightness-0 invert"
          />
          <div>
            <span className="text-xl font-black text-white tracking-tight">SynThera</span>
            <span className="ml-2 text-[10px] text-purple-400 font-semibold uppercase tracking-widest hidden sm:inline">Clinical Platform</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={goToLogin}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-full text-purple-300 text-sm font-semibold mb-8 animate-pulse">
          <Zap className="w-3.5 h-3.5" />
          Next-Generation Clinical Information System
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-none mb-6">
          <span className="text-white">Healthcare</span>
          <br />
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            Reimagined.
          </span>
        </h1>

        <p className="max-w-2xl text-lg md:text-xl text-gray-400 leading-relaxed mb-10">
          SynThera is a comprehensive clinical platform unifying patient records, medication workflows, vital monitoring, and real-time alerts — all in one cinematic, role-based interface.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            id="landing-get-started-btn"
            onClick={goToLogin}
            className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg rounded-2xl transition-all duration-300 flex items-center gap-3 shadow-2xl shadow-purple-500/40 hover:shadow-purple-500/60 hover:scale-105"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-50 group-hover:opacity-75 transition-opacity" />
            <span className="relative">Get Started</span>
            <ChevronRight className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <a
            href="#features"
            className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/20 hover:border-white/30 text-white font-semibold text-lg rounded-2xl transition-all duration-300"
          >
            Explore Features
          </a>
        </div>

        {/* Hero graphic — animated dashboard preview */}
        <div className="relative mt-20 w-full max-w-5xl">
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent z-10 h-24 bottom-0 top-auto" />
          <div className="relative bg-white/5 backdrop-blur-2xl rounded-3xl border border-white/10 p-1 shadow-2xl shadow-purple-500/10">
            {/* Fake dashboard preview */}
            <div className="rounded-2xl overflow-hidden bg-gray-900/80 p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
                <div className="flex-1 h-4 bg-white/5 rounded-full ml-2" />
              </div>
              {/* Mock stats bar */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Active Patients', val: '24', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
                  { label: 'Pending Meds', val: '7', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
                  { label: 'Critical Alerts', val: '3', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
                  { label: 'Staff Online', val: '12', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
                ].map(s => (
                  <div key={s.label} className={`rounded-xl border ${s.bg} p-3`}>
                    <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              {/* Mock chart waveform */}
              <div className="bg-white/5 rounded-xl p-3 mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="w-3 h-3 text-red-400" />
                  <span className="text-[10px] text-gray-400">Live ECG — Patient ICU-04</span>
                  <span className="ml-auto text-[10px] text-green-400 animate-pulse">● Live</span>
                </div>
                <svg viewBox="0 0 400 60" className="w-full h-10">
                  <polyline
                    points="0,30 20,30 30,10 40,50 50,30 80,30 90,5 100,55 110,30 140,30 150,15 160,45 170,30 200,30 210,8 220,52 230,30 260,30 270,12 280,48 290,30 320,30 330,10 340,50 350,30 380,30 390,20 400,30"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2"
                    className="animate-pulse"
                  />
                </svg>
              </div>
              {/* Mock patient rows - removed */}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats section removed ────────────────────────────────────────────── */}

      {/* ── Features ─────────────────────────────────────────────────────────── */}
      <section id="features" className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3">Core Capabilities</p>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Everything Clinical Staff Needs</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Built around real clinical workflows — from the ICU bedside to the pharmacy counter.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              icon={<Activity className="w-6 h-6 text-emerald-400" />}
              title="Real-Time Vital Monitoring"
              desc="Continuous waveform display for ECG, SpO₂, and hemodynamic parameters. Automated clinical alerts on critical threshold breaches."
              color="bg-emerald-500/15 border border-emerald-500/30"
            />
            <FeatureCard
              icon={<Pill className="w-6 h-6 text-sky-400" />}
              title="3-Step Medication Safety"
              desc="Physician prescribes → Pharmacist verifies & dispenses → Nurse administers. Full audit trail at every step prevents medication errors."
              color="bg-sky-500/15 border border-sky-500/30"
            />
            <FeatureCard
              icon={<FlaskConical className="w-6 h-6 text-violet-400" />}
              title="Integrated Lab Orders"
              desc="Order and track laboratory results in real-time. Critical value flagging with automatic escalation notifications to the attending physician."
              color="bg-violet-500/15 border border-violet-500/30"
            />
            <FeatureCard
              icon={<Bell className="w-6 h-6 text-red-400" />}
              title="Smart Clinical Alerts"
              desc="Severity-graded alerts (Critical → Low) with sound notifications. Role-specific alert queues ensure the right person responds first."
              color="bg-red-500/15 border border-red-500/30"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6 text-amber-400" />}
              title="HIPAA-Grade Security"
              desc="Role-based access control with audit logging on every action. Session timeouts, screenshot prevention, and watermarked PHI displays."
              color="bg-amber-500/15 border border-amber-500/30"
            />
            <FeatureCard
              icon={<BarChart3 className="w-6 h-6 text-pink-400" />}
              title="Clinical Analytics"
              desc="Patient timeline, trend charts, and administrative dashboards. Full audit log export for compliance reporting and quality improvement."
              color="bg-pink-500/15 border border-pink-500/30"
            />
            <FeatureCard
              icon={<Stethoscope className="w-6 h-6 text-blue-400" />}
              title="Physician Dashboard"
              desc="Patient rounding list, prescription pad, lab order entry, and progress note authoring — all in one role-optimized view."
              color="bg-blue-500/15 border border-blue-500/30"
            />
            <FeatureCard
              icon={<Clock className="w-6 h-6 text-orange-400" />}
              title="Patient Timeline"
              desc="Chronological view of every clinical event — vitals, medications, labs, and notes — for complete patient story reconstruction."
              color="bg-orange-500/15 border border-orange-500/30"
            />
            <FeatureCard
              icon={<Globe className="w-6 h-6 text-teal-400" />}
              title="Offline Resilience"
              desc="Critical data persists locally. Staff can continue viewing patient records even without network connectivity, with automatic sync on reconnection."
              color="bg-teal-500/15 border border-teal-500/30"
            />
          </div>
        </div>
      </section>

      {/* ── Roles Section ────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-24 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3">Role-Based Access</p>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-5">Tailored for Every Clinical Role</h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-8">
                Each staff member sees exactly what they need — nothing more, nothing less. Purpose-built dashboards for every role in the clinical hierarchy.
              </p>
              <button
                onClick={goToLogin}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-white font-semibold transition-all hover:scale-105"
              >
                Access Your Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <RoleBadge
                role="Administrator"
                color="bg-purple-500/10 border-purple-500/30"
                desc="Full system control: user management, audit logs, and configuration"
                icon={<Shield className="w-4 h-4 text-purple-400" />}
              />
              <RoleBadge
                role="Physician"
                color="bg-blue-500/10 border-blue-500/30"
                desc="Patient dashboard, prescription pad, lab orders, and progress notes"
                icon={<Stethoscope className="w-4 h-4 text-blue-400" />}
              />
              <RoleBadge
                role="Nurse"
                color="bg-emerald-500/10 border-emerald-500/30"
                desc="Vital signs entry, medication administration, and nursing assessments"
                icon={<Heart className="w-4 h-4 text-emerald-400" />}
              />
              <RoleBadge
                role="Pharmacist"
                color="bg-amber-500/10 border-amber-500/30"
                desc="Medication verification, dispensing queue, and drug interaction review"
                icon={<Pill className="w-4 h-4 text-amber-400" />}
              />
              <RoleBadge
                role="Patient"
                color="bg-sky-500/10 border-sky-500/30"
                desc="Personal health record — vitals, medications, and clinical notes (read-only)"
                icon={<Eye className="w-4 h-4 text-sky-400" />}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust Badges ─────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-20 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Lock className="w-6 h-6 text-purple-400" />, title: 'HIPAA Compliant', desc: 'End-to-end audit logging, PHI watermarking, and screenshot prevention on all clinical views.' },
              { icon: <CheckCircle2 className="w-6 h-6 text-green-400" />, title: 'Clinical Safety First', desc: 'Multi-step medication verification chain prevents dispensing errors before they reach patients.' },
              { icon: <Star className="w-6 h-6 text-amber-400" />, title: 'Built for the Philippines', desc: 'Localized for Philippine healthcare settings with DOH-aligned clinical workflows and terminology.' },
            ].map(b => (
              <div key={b.title} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex items-start gap-4">
                <div className="p-2.5 bg-white/10 rounded-xl flex-shrink-0">{b.icon}</div>
                <div>
                  <h3 className="text-white font-bold mb-1">{b.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gradient-to-br from-purple-600/20 via-pink-600/10 to-blue-600/20 backdrop-blur-xl rounded-3xl border border-purple-500/30 p-12 text-center overflow-hidden">
            {/* Decorative blobs */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">
              <div className="inline-flex p-3 bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl shadow-purple-500/40 mb-6 border border-white/10">
                <img
                  src="/synthera-logo.png"
                  alt="SynThera"
                  className="w-14 h-14 object-contain brightness-0 invert"
                />
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                Ready to Transform<br />Patient Care?
              </h2>
              <p className="text-gray-300 text-lg mb-8 max-w-xl mx-auto">
                Sign in to your SynThera account and experience clinical care coordination at its finest.
              </p>
              <button
                id="landing-cta-login-btn"
                onClick={goToLogin}
                className="group relative inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg rounded-2xl transition-all duration-300 shadow-2xl shadow-purple-500/40 hover:shadow-purple-500/60 hover:scale-105"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                <span className="relative">Access Clinical Dashboard</span>
                <ChevronRight className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img
              src="/synthera-logo.png"
              alt="SynThera"
              className="h-5 w-auto object-contain brightness-0 invert opacity-70"
            />
            <span className="font-bold text-white">SynThera</span>
            <span className="text-gray-600 text-sm">· Clinical Information System v2.4.1</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <span>© 2025 SynThera Medical Solutions</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              All systems operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

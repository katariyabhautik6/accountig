import React, { useState } from 'react';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  Video,
  PlayCircle,
  FileText,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { PortalUser, UserRole } from '../types/erp';

interface AuthLoginViewProps {
  users: PortalUser[];
  onLogin: (user: PortalUser) => void;
}

const HIGHLIGHTS: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Video, title: 'Live Zoom & Meet classes', desc: 'Join, schedule and record lectures in one click.' },
  { icon: PlayCircle, title: 'Recorded video lectures', desc: 'Revise any topic, any time, at your own pace.' },
  { icon: FileText, title: 'Study PDFs & sample documents', desc: 'Taught notes and real-world bills for practice.' },
];

const DEMO_ROLES: { role: UserRole; icon: LucideIcon; desc: string }[] = [
  { role: 'Admin', icon: ShieldCheck, desc: 'Manage classes, content & students' },
  { role: 'Student', icon: UserRound, desc: 'Attend classes & study materials' },
];

export default function AuthLoginView({ users, onLogin }: AuthLoginViewProps) {
  const [email, setEmail] = useState('admin@learnpractice.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      setError('Invalid email or password. Please check your details or use a demo account below.');
      return;
    }
    if (found.status !== 'Active') {
      setError('This account is suspended. Please contact your Admin.');
      return;
    }
    setError('');
    onLogin(found);
  };

  const quickFill = (role: UserRole) => {
    const match = users.find((u) => u.role === role);
    if (match) {
      setEmail(match.email);
      setPassword(match.password);
      setError('');
    }
  };

  const activeDemoRole = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  )?.role;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="hero-surface relative hidden overflow-hidden text-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="grid-pattern pointer-events-none absolute inset-0" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 shadow-glow">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold tracking-tight">Learn &amp; Practice</div>
            <div className="text-xs font-semibold tracking-wide text-blue-600">ERP + LMS Portal</div>
          </div>
        </div>

        <div className="relative max-w-lg space-y-8">
          <img
            src="/illustrations/dashboard-hero.svg"
            alt=""
            className="animate-float pointer-events-none -mb-2 h-40 w-auto drop-shadow-[0_18px_30px_rgba(124,58,237,0.25)] xl:h-48"
          />
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-gold-600 ring-1 ring-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
              37 years of practical accounting excellence
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
              Learn accounting the way it is <span className="text-gradient">practised.</span>
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              One simple portal for live classes, recorded lectures, taught notes and real sample
              documents — built for students and institutes.
            </p>
          </div>

          <ul className="space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-card ring-1 ring-blue-100">
                  <Icon className="h-5 w-5 text-blue-600" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-sm text-slate-500">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Learn &amp; Practice. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center bg-white px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px] space-y-8 animate-card">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-glow">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-base font-extrabold text-slate-900">Learn &amp; Practice</div>
              <div className="text-xs text-slate-500">ERP + LMS Portal</div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
            <p className="text-sm text-slate-500">Sign in to continue to your portal.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400"
                  placeholder="you@institute.in"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-violet-600 to-violet-700 py-3 text-sm font-semibold text-white shadow-glow hover:from-violet-700 hover:to-violet-800"
            >
              Sign in
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              Try a demo account
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {DEMO_ROLES.map(({ role, icon: Icon, desc }) => {
                const selected = activeDemoRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => quickFill(role)}
                    aria-pressed={selected}
                    className={`rounded-xl border p-3 text-left ${
                      selected
                        ? 'border-blue-400 bg-blue-50 ring-4 ring-blue-100'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                  >
                    <span
                      className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${
                        selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="block text-sm font-semibold text-slate-900">{role}</span>
                    <span className="block text-xs leading-snug text-slate-500">{desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

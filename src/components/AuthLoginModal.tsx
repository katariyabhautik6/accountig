import React, { useState } from 'react';
import { GraduationCap, Lock, Mail, ArrowRight } from 'lucide-react';
import type { PortalUser, UserRole } from '../types/erp';

interface AuthLoginViewProps {
  users: PortalUser[];
  onLogin: (user: PortalUser) => void;
}

export default function AuthLoginView({ users, onLogin }: AuthLoginViewProps) {
  const [email, setEmail] = useState('admin@learnpractice.in');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      setError('Invalid email or password. Use one of the quick-fill portal accounts below.');
      return;
    }
    if (found.status !== 'Active') {
      setError('This account is suspended. Contact Admin.');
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#131c2e] via-slate-900 to-blue-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl border border-slate-200 space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Learn &amp; Practice – ERP + LMS</h1>
            <p className="text-xs text-slate-500">37 Years Practical Accounting Portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Sign In to Portal <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Quick-Fill Demo Accounts
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['Admin', 'Student'] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => quickFill(r)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

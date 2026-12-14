import React, { useState } from 'react';
import {
  Bell,
  UserCircle,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import type { ErpLmsStore } from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

/* ---------------- NOTIFICATIONS VIEW ---------------- */
export function NotificationsView({
  store,
  onMarkAllRead,
}: {
  store: ErpLmsStore;
  onMarkAllRead: () => void;
}) {
  return (
    <div className="space-y-5 max-w-3xl animate-view">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" /> Notifications &amp; Announcements
          </h1>
          <p className="text-xs text-slate-500">
            New PDF uploads, study notes, and institute announcements
          </p>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
        >
          Mark All Read
        </button>
      </div>

      <div className="space-y-2.5">
        {store.notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 shadow-xs ${n.unread ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-white'
              }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-800">{n.title}</span>
              <span className="text-[11px] text-slate-400">{n.time}</span>
            </div>
            <p className="mt-1 text-xs text-slate-600">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- PROFILE VIEW ---------------- */
export function ProfileView({
  store,
  updateStore,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
}) {
  const [name, setName] = useState(store.activeUserName);
  const [password, setPassword] = useState('');
  const [saved, setSaved] = useState(false);

  const studentProfile = store.students.find(
    (s) =>
      s.email.toLowerCase() === store.activeUserEmail.toLowerCase() ||
      s.name.toLowerCase() === store.activeUserName.toLowerCase()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore((prev) => ({
      ...prev,
      activeUserName: name.trim() || prev.activeUserName,
      users: prev.users.map((u) =>
        u.email.toLowerCase() === prev.activeUserEmail.toLowerCase()
          ? {
            ...u,
            name: name.trim() || u.name,
            ...(password.trim() ? { password: password.trim() } : {}),
          }
          : u
      ),
    }));
    setPassword('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5 max-w-2xl animate-view">
      <div>
        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <UserCircle className="h-5 w-5 text-blue-600" /> My Profile
        </h1>
        <p className="text-xs text-slate-500">Account details &amp; security</p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
            {store.activeUserName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-base font-bold text-slate-900">{store.activeUserName}</div>
            <div className="text-xs text-slate-500">
              {store.activeUserEmail} • {store.activeRole} Portal
            </div>
            {studentProfile && (
              <div className="mt-1 text-[11px] font-semibold text-blue-600">
                Roll No: {studentProfile.rollNo} • {studentProfile.batch}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            New Password (Optional)
          </label>
          <input
            type="password"
            placeholder="Leave blank to keep current password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Update Profile
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-4 w-4" /> Profile updated!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

/* ---------------- 403 ACCESS RESTRICTED GUARD VIEW ---------------- */
export function AccessDeniedView({
  role,
  attemptedTab,
  onBack,
}: {
  role: string;
  attemptedTab: string;
  onBack: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm space-y-4">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <div>
        <h2 className="text-lg font-bold text-slate-900">403 — Access Restricted</h2>
        <p className="mt-1 text-xs text-slate-500">
          Your current role (<strong>{role}</strong>) does not have permission to access{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-rose-700">#{attemptedTab}</code>.
        </p>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
      >
        Return to My Dashboard
      </button>
    </div>
  );
}

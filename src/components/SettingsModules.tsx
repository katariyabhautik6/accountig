import React, { useState } from 'react';
import {
  ShieldCheck,
  Settings,
  HardDriveDownload,
  RotateCcw,
  Download,
  Upload,
  CheckCircle2,
  Plus,
  X,
} from 'lucide-react';
import { getStorageStats } from '../store/erpStore';
import { assertActionPermission } from '../store/rbacGuard';
import type { ErpLmsStore, PortalUser, UserRole } from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

export function UsersRolesView({
  store,
  updateStore,
  onSwitchRole,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onSwitchRole: (role: UserRole) => void;
}) {
  const [form, setForm] = useState<{ name: string; email: string; role: UserRole }>({
    name: '',
    email: '',
    role: 'Student',
  });
  const [showForm, setShowForm] = useState(false);

  const addUser = (e: React.FormEvent) => {
    e.preventDefault();
    assertActionPermission(store.activeRole, 'manage_users');
    if (!form.name.trim()) return;
    const u: PortalUser = {
      id: 'usr-' + Date.now(),
      name: form.name.trim(),
      email: form.email.trim() || 'user@learnpractice.in',
      password: form.role.toLowerCase() + '123',
      role: form.role,
      status: 'Active',
      lastLogin: 'Just now',
    };
    updateStore((prev) => ({ ...prev, users: [u, ...prev.users] }));
    setForm({ name: '', email: '', role: 'Student' });
    setShowForm(false);
  };

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" /> Users &amp; Roles
          </h1>
          <p className="text-xs text-slate-500">
            Role-based access for Admin and Students
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1">
            {(['Admin', 'Student'] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onSwitchRole(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  store.activeRole === r
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Preview as {r}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Close' : 'Add User'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {showForm && (
          <form
            onSubmit={addUser}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Add Portal User</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <option value="Admin">Admin</option>
                <option value="Student">Student</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Create User
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 px-3">Email</th>
                <th className="py-2 px-3">Role</th>
                <th className="py-2 px-3">Last Login</th>
                <th className="py-2 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {store.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-800">{u.name}</td>
                  <td className="py-2.5 px-3 text-slate-500">{u.email}</td>
                  <td className="py-2.5 px-3">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{u.lastLogin}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({
  store,
  updateStore,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
}) {
  const activeCompany =
    store.companies.find((c) => c.id === store.activeCompanyId) || store.companies[0];
  const [name, setName] = useState(activeCompany?.name || '');
  const [gstin, setGstin] = useState(activeCompany?.gstin || '');
  const [instituteName, setInstituteName] = useState(store.instituteName);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStore((prev) => ({
      ...prev,
      instituteName,
      companies: prev.companies.map((c) =>
        c.id === prev.activeCompanyId ? { ...c, name, gstin } : c
      ),
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Settings className="h-5 w-5 text-slate-700" /> System &amp; Institute Settings
        </h1>
        <p className="text-xs text-slate-500">
          Configure institute details, active practice company, and localStorage persistence
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Institute Name
          </label>
          <input
            type="text"
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Active Practice Company Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">GSTIN</label>
          <input
            type="text"
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Save Settings
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-4 w-4" /> Saved to localStorage!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

export function BackupRestoreView({
  store,
  onRestoreData,
  onResetDemo,
}: {
  store: ErpLmsStore;
  onRestoreData: (data: Partial<ErpLmsStore>) => void;
  onResetDemo: () => void;
}) {
  const [message, setMessage] = useState('');
  const stats = getStorageStats();

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learn-practice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Backup JSON exported successfully!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<ErpLmsStore>;
        onRestoreData(parsed);
        setMessage('Backup restored into localStorage!');
      } catch {
        setMessage('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <HardDriveDownload className="h-5 w-5 text-emerald-600" /> Backup &amp; Restore
        </h1>
        <p className="text-xs text-slate-500">
          Export your ERP &amp; LMS localStorage snapshot as JSON or restore initial training data anytime
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="rounded-xl bg-slate-50 p-4 text-xs flex items-center justify-between">
          <div>
            <div className="font-semibold text-slate-800">LocalStorage Footprint</div>
            <div className="text-slate-500">Last Backup: {store.lastBackupAt}</div>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 font-bold text-blue-700">
            {stats.kb} KB stored
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" /> Download JSON Backup
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="h-4 w-4" /> Restore from JSON
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>

          <button
            type="button"
            onClick={() => {
              onResetDemo();
              setMessage('Reset to clean initial training data!');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
        </div>

        {message && (
          <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

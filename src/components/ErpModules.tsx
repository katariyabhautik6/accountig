import React, { useState } from 'react';
import {
  Building2,
  Plus,
  CheckCircle2,
  ArrowRight,
  Truck,
  Calculator,
  Rocket,
  Search,
  Pencil,
  Trash2,
  Download,
  Printer,
  Eye,
  X,
} from 'lucide-react';
import {
  formatINR,
  formatDisplayDate,
  computeLedgerBalances,
  getNextVoucherNumber,
} from '../store/erpStore';
import { exportToCsv, exportToExcelHtml, printHtmlReport } from '../utils/exportUtils';
import type {
  DeliveryChallan,
  ErpLmsStore,
  LedgerAccount,
  LedgerGroup,
  PracticeCompany,
  PurchaseOrder,
  SalesOrder,
  VoucherRecord,
  VoucherType,
} from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

/* ---------------- QUICK START ---------------- */
export function QuickStartView({
  store,
  onNavigate,
  onOpenVoucherModal,
}: {
  store: ErpLmsStore;
  onNavigate: (tab: string) => void;
  onOpenVoucherModal: (type: VoucherType) => void;
}) {
  const steps = [
    {
      title: '1. Setup Company, Customers, Suppliers & Ledgers',
      desc: 'Add companies with GSTIN, customers, suppliers, items, and opening balances in Master Data.',
      done: store.companies.length > 0 && store.ledgers.length >= 6,
      actionLabel: 'Open Master Data',
      onAction: () => onNavigate('master-data'),
    },
    {
      title: '2. Purchase Orders, Bills & Purchase Returns',
      desc: 'Enter vendor purchase bills, track Input GST Credit, or record purchase returns.',
      done: store.vouchers.some((v) => v.type === 'Purchase Invoice'),
      actionLabel: 'New Purchase Bill',
      onAction: () => onOpenVoucherModal('Purchase Invoice'),
    },
    {
      title: '3. Sales Orders → Delivery Challans → Sales Invoices',
      desc: 'Manage dispatch orders, vehicle numbers, and GST tax invoices with auto stock reduction.',
      done: store.deliveryChallans.length > 0 && store.vouchers.some((v) => v.type === 'Sales Invoice'),
      actionLabel: 'Open Sales Cycle',
      onAction: () => onNavigate('sales'),
    },
    {
      title: '4. Payment, Receipt, Contra, Journal, Debit & Credit Notes',
      desc: 'Post connected double-entry accounting vouchers with print & export.',
      done: store.vouchers.some((v) => v.type === 'Contra' || v.type === 'Receipt'),
      actionLabel: 'Open Accounting',
      onAction: () => onNavigate('accounting'),
    },
    {
      title: '5. Reconcile Bank Statement (BRS)',
      desc: 'Match HDFC Bank statement lines against posted ERP vouchers.',
      done: store.bankStatements.some((b) => b.reconciled),
      actionLabel: 'Go to Banking',
      onAction: () => onNavigate('banking'),
    },
    {
      title: '6. Financial Reports & GST E-Filing',
      desc: 'Review Trial Balance, P&L, Balance Sheet, Ledger Reports, and GSTR-1/3B filings.',
      done: store.gstFilings.some((g) => g.status === 'Filed'),
      actionLabel: 'Open Reports',
      onAction: () => onNavigate('reports'),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-[#131c2e] to-blue-900 p-6 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <Rocket className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Quick Start — Practical ERP + LMS Workflow</h1>
            <p className="text-xs text-slate-300">
              Complete Tally-free practical accounting cycle backed by persistent storage &amp; Sandbox practice mode.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((s) => (
          <div
            key={s.title}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-800">{s.title}</h3>
                {s.done && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{s.desc}</p>
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={s.onAction}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                {s.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- MASTER DATA (Company, Customers, Suppliers, Items, Ledgers) ---------------- */
export function MasterDataView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [tab, setTab] = useState<'customers' | 'suppliers' | 'ledgers' | 'items' | 'companies'>('customers');
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);

  // Ledger / Customer / Supplier Form
  const [editingLedgerId, setEditingLedgerId] = useState<string | null>(null);
  const [ledgerForm, setLedgerForm] = useState<{
    name: string;
    group: LedgerGroup;
    gstin: string;
    openingBalance: string;
    phone: string;
    city: string;
  }>({
    name: '',
    group: 'Sundry Debtors',
    gstin: '',
    openingBalance: '',
    phone: '',
    city: '',
  });

  // Company Form
  const [editingCompId, setEditingCompId] = useState<string | null>(null);
  const [compForm, setCompForm] = useState({
    name: '',
    gstin: '',
    pan: '',
    state: 'Gujarat',
    fy: '2025-26',
    address: '',
    phone: '',
  });

  // Item Form
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemForm, setItemForm] = useState({
    sku: '',
    name: '',
    hsn: '8544',
    unit: 'Pcs',
    openingQty: '10',
    rate: '1500',
    gstRate: '18',
    reorderLevel: '10',
  });

  const ledgerBalances = computeLedgerBalances(store);
  const balanceMap = new Map(ledgerBalances.map((b) => [b.ledger.id, b]));

  const switchTab = (next: typeof tab) => {
    setTab(next);
    setSearch('');
    setShowForm(false);
    setEditingLedgerId(null);
    setEditingCompId(null);
    setEditingItemId(null);
    if (next === 'customers') {
      setLedgerForm((f) => ({ ...f, group: 'Sundry Debtors' }));
    } else if (next === 'suppliers') {
      setLedgerForm((f) => ({ ...f, group: 'Sundry Creditors' }));
    }
  };

  const handleSaveLedger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerForm.name.trim()) return;
    const isDr = [
      'Sundry Debtors',
      'Bank Accounts',
      'Cash-in-Hand',
      'Purchase Accounts',
      'Direct Expenses',
      'Indirect Expenses',
    ].includes(ledgerForm.group);

    if (editingLedgerId) {
      updateStore((prev) => ({
        ...prev,
        ledgers: prev.ledgers.map((l) =>
          l.id === editingLedgerId
            ? {
                ...l,
                name: ledgerForm.name.trim(),
                group: ledgerForm.group,
                gstin: ledgerForm.gstin.trim(),
                openingBalance: Number(ledgerForm.openingBalance) || 0,
                type: isDr ? 'Dr' : 'Cr',
                phone: ledgerForm.phone.trim() || '-',
                city: ledgerForm.city.trim() || 'Ahmedabad',
              }
            : l
        ),
      }));
      setEditingLedgerId(null);
    } else {
      const created: LedgerAccount = {
        id: 'led-' + Date.now(),
        name: ledgerForm.name.trim(),
        group: ledgerForm.group,
        gstin: ledgerForm.gstin.trim(),
        openingBalance: Number(ledgerForm.openingBalance) || 0,
        type: isDr ? 'Dr' : 'Cr',
        phone: ledgerForm.phone.trim() || '-',
        city: ledgerForm.city.trim() || 'Ahmedabad',
      };
      updateStore((prev) => ({ ...prev, ledgers: [created, ...prev.ledgers] }));
    }
    setLedgerForm({
      name: '',
      group: tab === 'suppliers' ? 'Sundry Creditors' : 'Sundry Debtors',
      gstin: '',
      openingBalance: '',
      phone: '',
      city: '',
    });
  };

  const handleEditLedger = (l: LedgerAccount) => {
    setEditingLedgerId(l.id);
    setShowForm(true);
    setLedgerForm({
      name: l.name,
      group: l.group,
      gstin: l.gstin,
      openingBalance: String(l.openingBalance),
      phone: l.phone === '-' ? '' : l.phone,
      city: l.city === '-' ? '' : l.city,
    });
  };

  const handleDeleteLedger = (id: string) => {
    updateStore((prev) => ({ ...prev, ledgers: prev.ledgers.filter((l) => l.id !== id) }));
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.name.trim()) return;
    if (editingCompId) {
      updateStore((prev) => ({
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === editingCompId
            ? {
                ...c,
                name: compForm.name.trim(),
                gstin: compForm.gstin.trim(),
                pan: compForm.pan.trim() || compForm.gstin.slice(2, 12),
                state: compForm.state,
                fy: compForm.fy,
                address: compForm.address.trim(),
                phone: compForm.phone.trim() || c.phone,
              }
            : c
        ),
      }));
      setEditingCompId(null);
    } else {
      const created: PracticeCompany = {
        id: 'comp-' + Date.now(),
        name: compForm.name.trim(),
        gstin: compForm.gstin.trim() || '24AABCP0000A1Z5',
        pan: compForm.pan.trim() || 'AABCP0000A',
        state: compForm.state,
        fy: compForm.fy,
        address: compForm.address.trim() || 'Ahmedabad, Gujarat',
        email: 'accounts@practicecompany.in',
        phone: compForm.phone.trim() || '+91 98000 00000',
      };
      updateStore((prev) => ({
        ...prev,
        companies: [...prev.companies, created],
        activeCompanyId: created.id,
      }));
    }
    setCompForm({ name: '', gstin: '', pan: '', state: 'Gujarat', fy: '2025-26', address: '', phone: '' });
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;
    if (editingItemId) {
      updateStore((prev) => ({
        ...prev,
        inventory: prev.inventory.map((it) =>
          it.id === editingItemId
            ? {
                ...it,
                sku: itemForm.sku.trim() || it.sku,
                name: itemForm.name.trim(),
                hsn: itemForm.hsn.trim() || '8500',
                unit: itemForm.unit.trim() || 'Pcs',
                openingQty: Number(itemForm.openingQty) || 0,
                rate: Number(itemForm.rate) || 0,
                gstRate: Number(itemForm.gstRate) || 18,
                reorderLevel: Number(itemForm.reorderLevel) || 10,
              }
            : it
        ),
      }));
      setEditingItemId(null);
    } else {
      const item = {
        id: 'itm-' + Date.now(),
        sku: itemForm.sku.trim() || `SKU-${store.inventory.length + 101}`,
        name: itemForm.name.trim(),
        hsn: itemForm.hsn.trim() || '8500',
        unit: itemForm.unit.trim() || 'Pcs',
        openingQty: Number(itemForm.openingQty) || 0,
        inQty: 0,
        outQty: 0,
        rate: Number(itemForm.rate) || 0,
        gstRate: Number(itemForm.gstRate) || 18,
        reorderLevel: Number(itemForm.reorderLevel) || 10,
      };
      updateStore((prev) => ({ ...prev, inventory: [item, ...prev.inventory] }));
    }
    setItemForm({ sku: '', name: '', hsn: '8544', unit: 'Pcs', openingQty: '10', rate: '1500', gstRate: '18', reorderLevel: '10' });
  };

  const q = search.trim().toLowerCase();
  const visibleLedgers = store.ledgers.filter((l) => {
    if (tab === 'customers' && l.group !== 'Sundry Debtors') return false;
    if (tab === 'suppliers' && l.group !== 'Sundry Creditors') return false;
    if (tab === 'ledgers' && groupFilter !== 'All' && l.group !== groupFilter) return false;
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.gstin.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      l.group.toLowerCase().includes(q)
    );
  });

  const visibleItems = store.inventory.filter(
    (it) =>
      !q ||
      it.name.toLowerCase().includes(q) ||
      it.sku.toLowerCase().includes(q) ||
      it.hsn.includes(q)
  );

  const exportMasterLedgers = () => {
    exportToExcelHtml(
      `master-${tab}.xls`,
      `Learn & Practice — ${tab.toUpperCase()}`,
      ['Name', 'Group', 'GSTIN', 'Phone', 'City', 'Opening Balance', 'Closing Balance'],
      visibleLedgers.map((l) => {
        const b = balanceMap.get(l.id);
        return [
          l.name,
          l.group,
          l.gstin || '-',
          l.phone,
          l.city,
          `${l.openingBalance} ${l.type}`,
          b ? `${b.closingBalance} ${b.closingType}` : `${l.openingBalance} ${l.type}`,
        ];
      })
    );
  };

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Master Data</h1>
          <p className="text-xs text-slate-500">
            Customers, Suppliers, Items, Ledgers &amp; Companies
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                ['customers', 'Customers'],
                ['suppliers', 'Suppliers'],
                ['items', 'Items'],
                ['ledgers', 'Ledgers'],
                ['companies', 'Companies'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add New
          </button>
        </div>
      </div>

      {(tab === 'customers' || tab === 'suppliers' || tab === 'ledgers') && (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={(e) => {
                handleSaveLedger(e);
                setShowForm(false);
              }}
              className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">
                  {editingLedgerId
                    ? 'Edit Record'
                    : tab === 'customers'
                    ? 'Add Customer'
                    : tab === 'suppliers'
                    ? 'Add Supplier'
                    : 'Create Ledger'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingLedgerId(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Party / Ledger Name"
                  value={ledgerForm.name}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, name: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                {tab === 'ledgers' && (
                  <select
                    value={ledgerForm.group}
                    onChange={(e) =>
                      setLedgerForm({ ...ledgerForm, group: e.target.value as LedgerGroup })
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <option value="Sundry Debtors">Sundry Debtors</option>
                    <option value="Sundry Creditors">Sundry Creditors</option>
                    <option value="Bank Accounts">Bank Accounts</option>
                    <option value="Cash-in-Hand">Cash-in-Hand</option>
                    <option value="Sales Accounts">Sales Accounts</option>
                    <option value="Purchase Accounts">Purchase Accounts</option>
                    <option value="Direct Expenses">Direct Expenses</option>
                    <option value="Indirect Expenses">Indirect Expenses</option>
                    <option value="Duties & Taxes">Duties &amp; Taxes</option>
                    <option value="Capital Account">Capital Account</option>
                  </select>
                )}
                <input
                  type="text"
                  placeholder="GSTIN (Optional)"
                  value={ledgerForm.gstin}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, gstin: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  placeholder="Opening Bal (₹)"
                  value={ledgerForm.openingBalance}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, openingBalance: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={ledgerForm.city}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, city: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Phone / Mobile"
                  value={ledgerForm.phone}
                  onChange={(e) => setLedgerForm({ ...ledgerForm, phone: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {editingLedgerId ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search name, GSTIN, city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                {tab === 'ledgers' && (
                  <select
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                  >
                    <option value="All">All Groups</option>
                    <option value="Sundry Debtors">Sundry Debtors</option>
                    <option value="Sundry Creditors">Sundry Creditors</option>
                    <option value="Bank Accounts">Bank Accounts</option>
                    <option value="Cash-in-Hand">Cash-in-Hand</option>
                    <option value="Sales Accounts">Sales Accounts</option>
                    <option value="Purchase Accounts">Purchase Accounts</option>
                    <option value="Direct Expenses">Direct Expenses</option>
                    <option value="Indirect Expenses">Indirect Expenses</option>
                    <option value="Duties & Taxes">Duties &amp; Taxes</option>
                    <option value="Capital Account">Capital Account</option>
                  </select>
                )}
                <button
                  type="button"
                  onClick={exportMasterLedgers}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> Excel
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 px-2">Group</th>
                    <th className="py-2 px-2">GSTIN / City</th>
                    <th className="py-2 px-2 text-right">Closing Bal.</th>
                    <th className="py-2 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleLedgers.map((l) => {
                    const bal = balanceMap.get(l.id);
                    return (
                      <tr key={l.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-slate-800">{l.name}</div>
                          <div className="text-[11px] text-slate-400">{l.phone}</div>
                        </td>
                        <td className="py-2.5 px-2">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {l.group}
                          </span>
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="font-mono text-[11px] text-slate-600">{l.gstin || '—'}</div>
                          <div className="text-[11px] text-slate-400">{l.city}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-bold text-slate-800">
                          {formatINR(bal ? bal.closingBalance : l.openingBalance)}{' '}
                          <span className="text-[10px] text-slate-500">
                            {bal ? bal.closingType : l.type}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleEditLedger(l)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLedger(l.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'items' && (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={(e) => {
                handleSaveItem(e);
                setShowForm(false);
              }}
              className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <h2 className="text-sm font-bold text-slate-800">
                {editingItemId ? 'Edit Stock Item' : 'Add Stock Item'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={itemForm.sku}
                  onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="HSN Code"
                  value={itemForm.hsn}
                  onChange={(e) => setItemForm({ ...itemForm, hsn: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Unit"
                  value={itemForm.unit}
                  onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Open Qty"
                  value={itemForm.openingQty}
                  onChange={(e) => setItemForm({ ...itemForm, openingQty: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Rate ₹"
                  value={itemForm.rate}
                  onChange={(e) => setItemForm({ ...itemForm, rate: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="GST %"
                  value={itemForm.gstRate}
                  onChange={(e) => setItemForm({ ...itemForm, gstRate: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingItemId(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {editingItemId ? 'Update Item' : 'Save Item'}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex justify-between items-center mb-3 gap-2">
              <input
                type="text"
                placeholder="Search item, SKU, HSN..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  exportToCsv(
                    'master-items.csv',
                    ['SKU', 'Item', 'HSN', 'Unit', 'Rate', 'GST%', 'Closing Qty'],
                    visibleItems.map((i) => [
                      i.sku,
                      i.name,
                      i.hsn,
                      i.unit,
                      i.rate,
                      i.gstRate,
                      i.openingQty + i.inQty - i.outQty,
                    ])
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 pr-3">Item</th>
                    <th className="py-2 px-2">HSN</th>
                    <th className="py-2 px-2 text-right">Rate</th>
                    <th className="py-2 px-2 text-right">Closing Qty</th>
                    <th className="py-2 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleItems.map((it) => (
                    <tr key={it.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-800">{it.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {it.sku} • GST {it.gstRate}%
                        </div>
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[11px]">{it.hsn}</td>
                      <td className="py-2.5 px-2 text-right">{formatINR(it.rate)}</td>
                      <td className="py-2.5 px-2 text-right font-bold">
                        {it.openingQty + it.inQty - it.outQty} {it.unit}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(it.id);
                            setShowForm(true);
                            setItemForm({
                              sku: it.sku,
                              name: it.name,
                              hsn: it.hsn,
                              unit: it.unit,
                              openingQty: String(it.openingQty),
                              rate: String(it.rate),
                              gstRate: String(it.gstRate),
                              reorderLevel: String(it.reorderLevel),
                            });
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateStore((prev) => ({
                              ...prev,
                              inventory: prev.inventory.filter((x) => x.id !== it.id),
                            }))
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'companies' && (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={(e) => {
                handleSaveCompany(e);
                setShowForm(false);
              }}
              className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <h2 className="text-sm font-bold text-slate-800">
                {editingCompId ? 'Edit Company' : 'Create Practice Company'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Company Legal Name"
                  value={compForm.name}
                  onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="GSTIN"
                  value={compForm.gstin}
                  onChange={(e) => setCompForm({ ...compForm, gstin: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={compForm.state}
                  onChange={(e) => setCompForm({ ...compForm, state: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="FY (2025-26)"
                  value={compForm.fy}
                  onChange={(e) => setCompForm({ ...compForm, fy: e.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Address"
                  value={compForm.address}
                  onChange={(e) => setCompForm({ ...compForm, address: e.target.value })}
                  className="sm:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingCompId(null);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {editingCompId ? 'Update Company' : 'Create & Select'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {store.companies.map((c) => {
              const active = c.id === store.activeCompanyId;
              return (
                <div
                  key={c.id}
                  className={`rounded-2xl border p-5 bg-white shadow-xs transition ${
                    active ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-1">
                      {active ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateStore((prev) => ({ ...prev, activeCompanyId: c.id }))}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Switch
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCompId(c.id);
                          setShowForm(true);
                          setCompForm({
                            name: c.name,
                            gstin: c.gstin,
                            pan: c.pan,
                            state: c.state,
                            fy: c.fy,
                            address: c.address,
                            phone: c.phone,
                          });
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {store.companies.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateStore((prev) => ({
                              ...prev,
                              companies: prev.companies.filter((x) => x.id !== c.id),
                              activeCompanyId:
                                prev.activeCompanyId === c.id
                                  ? prev.companies.find((x) => x.id !== c.id)?.id || ''
                                  : prev.activeCompanyId,
                            }))
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-800">{c.name}</h3>
                  <div className="mt-1 text-xs text-slate-500">GSTIN: {c.gstin}</div>
                  <div className="text-xs text-slate-500">
                    FY: {c.fy} • {c.state}
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">{c.address}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- SALES MODULE (Orders, Challans, Dispatch, Invoices) ---------------- */
export function SalesView({
  store,
  updateStore,
  onOpenVoucherModal,
  onEditVoucher,
  onDeleteVoucher,
  onSelectVoucher,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onOpenVoucherModal: (type: VoucherType) => void;
  onEditVoucher: (v: VoucherRecord) => void;
  onDeleteVoucher: (id: string) => void;
  onSelectVoucher: (v: VoucherRecord) => void;
}) {
  const [tab, setTab] = useState<'invoices' | 'orders' | 'challans'>('invoices');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [orderForm, setOrderForm] = useState({
    party: store.ledgers.find((l) => l.group === 'Sundry Debtors')?.name || 'Shree Enterprises',
    item: store.inventory[0]?.name || '',
    qty: 5,
    notes: '',
  });
  const [challanForm, setChallanForm] = useState({
    party: store.ledgers.find((l) => l.group === 'Sundry Debtors')?.name || 'Shree Enterprises',
    item: store.inventory[0]?.name || '',
    qty: 4,
    vehicleNo: 'GJ-01-TR-2025',
  });

  const q = search.trim().toLowerCase();
  const salesInvoices = store.vouchers.filter(
    (v) =>
      v.type === 'Sales Invoice' &&
      (!q || v.voucherNo.toLowerCase().includes(q) || v.party.toLowerCase().includes(q))
  );

  const createSalesOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const itemObj = store.inventory.find((i) => i.name === orderForm.item);
    const rate = itemObj?.rate || 1000;
    const amount = rate * (Number(orderForm.qty) || 1);
    const created: SalesOrder = {
      id: 'so-' + Date.now(),
      orderNo: `SO-2025-${String(store.salesOrders.length + 34).padStart(3, '0')}`,
      date: '2025-05-17',
      party: orderForm.party,
      item: orderForm.item,
      qty: Number(orderForm.qty) || 1,
      rate,
      amount,
      status: 'Approved',
      notes: orderForm.notes,
    };
    updateStore((prev) => ({ ...prev, salesOrders: [created, ...prev.salesOrders] }));
    setOrderForm({ ...orderForm, notes: '' });
    setShowForm(false);
  };

  const createDirectChallan = (e: React.FormEvent) => {
    e.preventDefault();
    const itemObj = store.inventory.find((i) => i.name === challanForm.item);
    const amount = (itemObj?.rate || 1000) * (Number(challanForm.qty) || 1);
    const challan: DeliveryChallan = {
      id: 'dc-' + Date.now(),
      challanNo: `DC-2025-${String(store.deliveryChallans.length + 88).padStart(3, '0')}`,
      date: '2025-05-17',
      dispatchNo: `DSP-2025-${String(store.deliveryChallans.length + 41).padStart(3, '0')}`,
      party: challanForm.party,
      vehicleNo: challanForm.vehicleNo || 'GJ-01-AB-0001',
      itemsSummary: `${challanForm.qty} × ${challanForm.item}`,
      status: 'Dispatched',
      sourceAmount: amount,
      sourceItem: challanForm.item,
      sourceQty: Number(challanForm.qty) || 1,
    };
    updateStore((prev) => ({ ...prev, deliveryChallans: [challan, ...prev.deliveryChallans] }));
    setShowForm(false);
  };

  const convertOrderToChallan = (so: SalesOrder) => {
    const challan: DeliveryChallan = {
      id: 'dc-' + Date.now(),
      challanNo: `DC-2025-${String(store.deliveryChallans.length + 88).padStart(3, '0')}`,
      date: '2025-05-17',
      dispatchNo: `DSP-2025-${String(store.deliveryChallans.length + 41).padStart(3, '0')}`,
      party: so.party,
      vehicleNo: 'GJ-01-TR-2025',
      itemsSummary: `${so.qty} × ${so.item}`,
      status: 'Dispatched',
      sourceAmount: so.amount,
      sourceItem: so.item,
      sourceQty: so.qty,
    };
    updateStore((prev) => ({
      ...prev,
      deliveryChallans: [challan, ...prev.deliveryChallans],
      salesOrders: prev.salesOrders.map((o) =>
        o.id === so.id ? { ...o, status: 'Dispatched' } : o
      ),
    }));
    setTab('challans');
  };

  const convertChallanToInvoice = (dc: DeliveryChallan) => {
    const amount = dc.sourceAmount || 45000;
    const taxAmount = Math.round((amount * 18) / 118);
    const inv: VoucherRecord = {
      id: 'v-' + Date.now(),
      type: 'Sales Invoice',
      voucherNo: getNextVoucherNumber(store.vouchers, 'Sales Invoice'),
      party: dc.party,
      contraAccount: 'GST Sales A/c',
      amount,
      taxableAmount: amount - taxAmount,
      taxAmount,
      gstType: 'Intra-State',
      date: '2025-05-17',
      status: 'Posted',
      referenceNo: dc.challanNo,
      narration: `Converted from ${dc.challanNo} / ${dc.dispatchNo}`,
      itemName: dc.sourceItem || dc.itemsSummary,
      qty: dc.sourceQty || 1,
    };
    updateStore((prev) => ({
      ...prev,
      vouchers: [inv, ...prev.vouchers],
      inventory: prev.inventory.map((it) =>
        it.name === dc.sourceItem ? { ...it, outQty: it.outQty + (dc.sourceQty || 1) } : it
      ),
      deliveryChallans: prev.deliveryChallans.map((c) =>
        c.id === dc.id ? { ...c, status: 'Invoiced' } : c
      ),
    }));
    setTab('invoices');
  };

  const exportSales = () => {
    exportToExcelHtml(
      'sales-invoices.xls',
      'Sales Invoices Register',
      ['Invoice No', 'Date', 'Customer', 'Item', 'Taxable', 'GST', 'Total', 'Status'],
      salesInvoices.map((i) => [
        i.voucherNo,
        i.date,
        i.party,
        i.itemName || i.narration,
        i.taxableAmount ?? i.amount - (i.taxAmount || 0),
        i.taxAmount || 0,
        i.amount,
        i.status,
      ])
    );
  };

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Sales &amp; Dispatch Cycle</h1>
          <p className="text-xs text-slate-500">
            Sales Orders → Delivery Challans &amp; Dispatch Orders → Sales Invoices
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                ['invoices', `Invoices (${salesInvoices.length})`],
                ['orders', `Orders (${store.salesOrders.length})`],
                ['challans', `Challans & Dispatch (${store.deliveryChallans.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setShowForm(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  tab === id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === 'invoices' ? (
            <button
              type="button"
              onClick={() => onOpenVoucherModal('Sales Invoice')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> New Sales Invoice
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showForm ? 'Close' : tab === 'orders' ? 'New Sales Order' : 'New Challan'}
            </button>
          )}
        </div>
      </div>

      {tab === 'invoices' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              placeholder="Search invoice no. or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={exportSales}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> Export Excel
              </button>
              <button
                type="button"
                onClick={() =>
                  printHtmlReport(
                    'Sales Invoices Register',
                    'Learn & Practice ERP',
                    `<table><thead><tr><th>No</th><th>Date</th><th>Customer</th><th class="num">Amount</th></tr></thead><tbody>${salesInvoices
                      .map(
                        (s) =>
                          `<tr><td>${s.voucherNo}</td><td>${s.date}</td><td>${s.party}</td><td class="num">${formatINR(
                            s.amount
                          )}</td></tr>`
                      )
                      .join('')}</tbody></table>`
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" /> Print / PDF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">Invoice No.</th>
                  <th className="py-2.5 px-2">Date</th>
                  <th className="py-2.5 px-2">Customer</th>
                  <th className="py-2.5 px-2">Item / Narration</th>
                  <th className="py-2.5 px-2 text-right">GST</th>
                  <th className="py-2.5 px-2 text-right">Amount</th>
                  <th className="py-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td
                      onClick={() => onSelectVoucher(inv)}
                      className="py-3 pr-3 font-semibold text-blue-600 cursor-pointer hover:underline"
                    >
                      {inv.voucherNo}
                    </td>
                    <td className="py-3 px-2 text-slate-500">{formatDisplayDate(inv.date)}</td>
                    <td className="py-3 px-2 font-semibold text-slate-800">{inv.party}</td>
                    <td className="py-3 px-2 text-slate-500 max-w-xs truncate">
                      {inv.itemName || inv.narration}
                    </td>
                    <td className="py-3 px-2 text-right text-slate-500">
                      {formatINR(inv.taxAmount || 0)}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-slate-800">
                      {formatINR(inv.amount)}
                    </td>
                    <td className="py-3 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectVoucher(inv)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="View / Print"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditVoucher(inv)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVoucher(inv.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={createSalesOrder}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">New Sales Order</h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={orderForm.party}
                  onChange={(e) => setOrderForm({ ...orderForm, party: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.ledgers
                    .filter((l) => l.group === 'Sundry Debtors')
                    .map((l) => (
                      <option key={l.id}>{l.name}</option>
                    ))}
                </select>
                <select
                  value={orderForm.item}
                  onChange={(e) => setOrderForm({ ...orderForm, item: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.inventory.map((it) => (
                    <option key={it.id} value={it.name}>
                      {it.name} ({formatINR(it.rate)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={orderForm.qty}
                  onChange={(e) => setOrderForm({ ...orderForm, qty: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  placeholder="Quantity"
                />
                <input
                  type="text"
                  value={orderForm.notes}
                  onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  placeholder="Delivery notes..."
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Create Sales Order
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2 pr-3">Order No.</th>
                  <th className="py-2 px-3">Customer</th>
                  <th className="py-2 px-3">Item &amp; Qty</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {store.salesOrders.map((so) => (
                  <tr key={so.id}>
                    <td className="py-3 pr-3 font-semibold text-slate-800">{so.orderNo}</td>
                    <td className="py-3 px-3">{so.party}</td>
                    <td className="py-3 px-3 text-slate-500">
                      {so.qty} × {so.item}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold">{formatINR(so.amount)}</td>
                    <td className="py-3 px-3">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {so.status}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      {so.status !== 'Dispatched' && so.status !== 'Converted to Invoice' && (
                        <button
                          type="button"
                          onClick={() => convertOrderToChallan(so)}
                          className="mr-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-700"
                        >
                          Make Challan
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            salesOrders: prev.salesOrders.filter((x) => x.id !== so.id),
                          }))
                        }
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'challans' && (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={createDirectChallan}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">New Delivery Challan &amp; Dispatch</h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={challanForm.party}
                  onChange={(e) => setChallanForm({ ...challanForm, party: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.ledgers
                    .filter((l) => l.group === 'Sundry Debtors')
                    .map((l) => (
                      <option key={l.id}>{l.name}</option>
                    ))}
                </select>
                <select
                  value={challanForm.item}
                  onChange={(e) => setChallanForm({ ...challanForm, item: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.inventory.map((it) => (
                    <option key={it.id} value={it.name}>
                      {it.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={challanForm.qty}
                  onChange={(e) => setChallanForm({ ...challanForm, qty: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  placeholder="Qty"
                />
                <input
                  type="text"
                  value={challanForm.vehicleNo}
                  onChange={(e) => setChallanForm({ ...challanForm, vehicleNo: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  placeholder="Vehicle No."
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Generate Challan &amp; Dispatch
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">Challan / Dispatch</th>
                  <th className="py-2.5 px-2">Customer</th>
                  <th className="py-2.5 px-2">Vehicle</th>
                  <th className="py-2.5 px-2">Items</th>
                  <th className="py-2.5 px-2">Status</th>
                  <th className="py-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {store.deliveryChallans.map((dc) => (
                  <tr key={dc.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-800">{dc.challanNo}</div>
                      <div className="text-[11px] text-slate-400">{dc.dispatchNo}</div>
                    </td>
                    <td className="py-3 px-2 font-medium">{dc.party}</td>
                    <td className="py-3 px-2 font-mono text-[11px] text-slate-500">
                      {dc.vehicleNo}
                    </td>
                    <td className="py-3 px-2 text-slate-500">{dc.itemsSummary}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          dc.status === 'Invoiced'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {dc.status}
                      </span>
                    </td>
                    <td className="py-3 pl-2 text-right whitespace-nowrap">
                      {dc.status !== 'Invoiced' && (
                        <button
                          type="button"
                          onClick={() => convertChallanToInvoice(dc)}
                          className="mr-1 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                        >
                          <Truck className="h-3 w-3" /> Convert to Invoice
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            deliveryChallans: prev.deliveryChallans.filter((x) => x.id !== dc.id),
                          }))
                        }
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- PURCHASES MODULE (Orders, Bills, Returns) ---------------- */
export function PurchasesView({
  store,
  updateStore,
  onOpenVoucherModal,
  onEditVoucher,
  onDeleteVoucher,
  onSelectVoucher,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onOpenVoucherModal: (type: VoucherType) => void;
  onEditVoucher: (v: VoucherRecord) => void;
  onDeleteVoucher: (id: string) => void;
  onSelectVoucher: (v: VoucherRecord) => void;
}) {
  const [tab, setTab] = useState<'bills' | 'orders' | 'returns'>('bills');
  const [search, setSearch] = useState('');
  const [showPoForm, setShowPoForm] = useState(false);
  const [poForm, setPoForm] = useState({
    party: store.ledgers.find((l) => l.group === 'Sundry Creditors')?.name || 'Om Traders',
    item: store.inventory[0]?.name || '',
    qty: 10,
  });

  const q = search.trim().toLowerCase();
  const purchaseBills = store.vouchers.filter(
    (v) =>
      v.type === 'Purchase Invoice' &&
      (!q || v.voucherNo.toLowerCase().includes(q) || v.party.toLowerCase().includes(q))
  );
  const purchaseReturns = store.vouchers.filter(
    (v) =>
      v.type === 'Purchase Return' &&
      (!q || v.voucherNo.toLowerCase().includes(q) || v.party.toLowerCase().includes(q))
  );

  const createPo = (e: React.FormEvent) => {
    e.preventDefault();
    const itemObj = store.inventory.find((i) => i.name === poForm.item);
    const rate = itemObj?.rate || 1000;
    const amount = rate * (Number(poForm.qty) || 1);
    const created: PurchaseOrder = {
      id: 'po-' + Date.now(),
      orderNo: `PO-2025-${String(store.purchaseOrders.length + 29).padStart(3, '0')}`,
      date: '2025-05-17',
      party: poForm.party,
      item: poForm.item,
      qty: Number(poForm.qty) || 1,
      rate,
      amount,
      status: 'Open',
    };
    updateStore((prev) => ({ ...prev, purchaseOrders: [created, ...prev.purchaseOrders] }));
    setShowPoForm(false);
  };

  const convertPoToBill = (po: PurchaseOrder) => {
    const taxAmount = Math.round((po.amount * 18) / 118);
    const bill: VoucherRecord = {
      id: 'v-' + Date.now(),
      type: 'Purchase Invoice',
      voucherNo: getNextVoucherNumber(store.vouchers, 'Purchase Invoice'),
      party: po.party,
      contraAccount: 'GST Purchase A/c',
      amount: po.amount,
      taxableAmount: po.amount - taxAmount,
      taxAmount,
      gstType: 'Intra-State',
      date: '2025-05-17',
      status: 'Posted',
      referenceNo: po.orderNo,
      narration: `Purchase bill posted against ${po.orderNo}`,
      itemName: po.item,
      qty: po.qty,
    };
    updateStore((prev) => ({
      ...prev,
      vouchers: [bill, ...prev.vouchers],
      inventory: prev.inventory.map((it) =>
        it.name === po.item ? { ...it, inQty: it.inQty + po.qty } : it
      ),
      purchaseOrders: prev.purchaseOrders.map((p) =>
        p.id === po.id ? { ...p, status: 'Billed' } : p
      ),
    }));
    setTab('bills');
  };

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Purchases, Orders &amp; Returns</h1>
          <p className="text-xs text-slate-500">
            Purchase Orders → Vendor Purchase Bills → Purchase Returns (Rejection Out)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setTab('bills');
                setShowPoForm(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'bills' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Bills ({purchaseBills.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('orders');
                setShowPoForm(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'orders' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Orders ({store.purchaseOrders.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('returns');
                setShowPoForm(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'returns' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Returns ({purchaseReturns.length})
            </button>
          </div>
          {tab === 'orders' ? (
            <button
              type="button"
              onClick={() => setShowPoForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              {showPoForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showPoForm ? 'Close' : 'New Purchase Order'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onOpenVoucherModal(tab === 'returns' ? 'Purchase Return' : 'Purchase Invoice')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />{' '}
              {tab === 'returns' ? 'New Purchase Return' : 'New Purchase Bill'}
            </button>
          )}
        </div>
      </div>

      {(tab === 'bills' || tab === 'returns') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              placeholder="Search voucher no. or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                exportToExcelHtml(
                  `purchase-${tab}.xls`,
                  `Purchase ${tab.toUpperCase()} Register`,
                  ['Voucher No', 'Date', 'Supplier', 'Item', 'ITC GST', 'Total'],
                  (tab === 'bills' ? purchaseBills : purchaseReturns).map((b) => [
                    b.voucherNo,
                    b.date,
                    b.party,
                    b.itemName || b.narration,
                    b.taxAmount || 0,
                    b.amount,
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export Excel
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">Voucher No.</th>
                  <th className="py-2.5 px-2">Date</th>
                  <th className="py-2.5 px-2">Supplier</th>
                  <th className="py-2.5 px-2">Item / Narration</th>
                  <th className="py-2.5 px-2 text-right">ITC GST</th>
                  <th className="py-2.5 px-2 text-right">Amount</th>
                  <th className="py-2.5 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(tab === 'bills' ? purchaseBills : purchaseReturns).map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td
                      onClick={() => onSelectVoucher(b)}
                      className="py-3 pr-3 font-semibold text-emerald-700 cursor-pointer hover:underline"
                    >
                      {b.voucherNo}
                    </td>
                    <td className="py-3 px-2 text-slate-500">{formatDisplayDate(b.date)}</td>
                    <td className="py-3 px-2 font-semibold text-slate-800">{b.party}</td>
                    <td className="py-3 px-2 text-slate-500">{b.itemName || b.narration}</td>
                    <td className="py-3 px-2 text-right text-slate-500">
                      {formatINR(b.taxAmount || 0)}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-slate-800">
                      {formatINR(b.amount)}
                    </td>
                    <td className="py-3 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectVoucher(b)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditVoucher(b)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVoucher(b.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {tab === 'returns' && purchaseReturns.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No Purchase Returns recorded yet. Click &ldquo;New Purchase Return&rdquo; to post one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {showPoForm && (
            <form
              onSubmit={createPo}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800">Create Purchase Order</h2>
                <button
                  type="button"
                  onClick={() => setShowPoForm(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={poForm.party}
                  onChange={(e) => setPoForm({ ...poForm, party: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.ledgers
                    .filter((l) => l.group === 'Sundry Creditors')
                    .map((l) => (
                      <option key={l.id}>{l.name}</option>
                    ))}
                </select>
                <select
                  value={poForm.item}
                  onChange={(e) => setPoForm({ ...poForm, item: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  {store.inventory.map((it) => (
                    <option key={it.id} value={it.name}>
                      {it.name} ({formatINR(it.rate)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={poForm.qty}
                  onChange={(e) => setPoForm({ ...poForm, qty: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Save Purchase Order
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2 pr-3">PO No.</th>
                  <th className="py-2 px-3">Supplier</th>
                  <th className="py-2 px-3">Item &amp; Qty</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {store.purchaseOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="py-3 pr-3 font-semibold text-slate-800">{po.orderNo}</td>
                    <td className="py-3 px-3">{po.party}</td>
                    <td className="py-3 px-3 text-slate-500">
                      {po.qty} × {po.item}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold">{formatINR(po.amount)}</td>
                    <td className="py-3 px-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      {po.status === 'Open' && (
                        <button
                          type="button"
                          onClick={() => convertPoToBill(po)}
                          className="mr-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                        >
                          Convert to Bill
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            purchaseOrders: prev.purchaseOrders.filter((x) => x.id !== po.id),
                          }))
                        }
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- ACCOUNTING (Payment, Receipt, Contra, Journal, Debit/Credit Notes) ---------------- */
export function AccountingView({
  store,
  onOpenVoucherModal,
  onEditVoucher,
  onDeleteVoucher,
  onSelectVoucher,
}: {
  store: ErpLmsStore;
  onOpenVoucherModal: (type: VoucherType) => void;
  onEditVoucher: (v: VoucherRecord) => void;
  onDeleteVoucher: (id: string) => void;
  onSelectVoucher: (v: VoucherRecord) => void;
}) {
  const [filterType, setFilterType] = useState('All');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = store.vouchers.filter((v) => {
    if (filterType !== 'All' && v.type !== filterType) return false;
    if (!q) return true;
    return (
      v.voucherNo.toLowerCase().includes(q) ||
      v.party.toLowerCase().includes(q) ||
      v.narration.toLowerCase().includes(q)
    );
  });

  const voucherShortcuts: VoucherType[] = [
    'Payment',
    'Receipt',
    'Contra',
    'Journal Entry',
    'Debit Note',
    'Credit Note',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Accounting Vouchers</h1>
          <p className="text-xs text-slate-500">
            Payment, Receipt, Contra, Journal Entry, Debit Note &amp; Credit Note with connected ledgers
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {voucherShortcuts.map((vt) => (
            <button
              key={vt}
              type="button"
              onClick={() => onOpenVoucherModal(vt)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/40"
            >
              + {vt}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-blue-600" />
            <input
              type="text"
              placeholder="Search voucher no., party, narration..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs w-60"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportToExcelHtml(
                  'accounting-vouchers.xls',
                  'Accounting Vouchers Register',
                  ['Voucher No', 'Type', 'Primary A/c', 'Counter A/c', 'Date', 'Amount', 'Narration'],
                  filtered.map((v) => [
                    v.voucherNo,
                    v.type,
                    v.party,
                    v.contraAccount || '-',
                    v.date,
                    v.amount,
                    v.narration,
                  ])
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Excel
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'All',
            'Sales Invoice',
            'Purchase Invoice',
            'Purchase Return',
            'Payment',
            'Receipt',
            'Contra',
            'Journal Entry',
            'Debit Note',
            'Credit Note',
          ].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                filterType === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2 pr-3">Voucher No.</th>
                <th className="py-2 px-2">Type</th>
                <th className="py-2 px-2">Primary Ledger</th>
                <th className="py-2 px-2">Counter A/c</th>
                <th className="py-2 px-2">Date</th>
                <th className="py-2 px-2 text-right">Amount</th>
                <th className="py-2 pl-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td
                    onClick={() => onSelectVoucher(v)}
                    className="py-2.5 pr-3 font-semibold text-blue-600 cursor-pointer hover:underline"
                  >
                    {v.voucherNo}
                  </td>
                  <td className="py-2.5 px-2">{v.type}</td>
                  <td className="py-2.5 px-2 font-medium text-slate-800">{v.party}</td>
                  <td className="py-2.5 px-2 text-slate-500">{v.contraAccount || '—'}</td>
                  <td className="py-2.5 px-2 text-slate-500">{formatDisplayDate(v.date)}</td>
                  <td className="py-2.5 px-2 text-right font-bold">{formatINR(v.amount)}</td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectVoucher(v)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditVoucher(v)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVoucher(v.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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

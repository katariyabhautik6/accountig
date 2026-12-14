import React, { useState } from 'react';
import {
  Package,
  Landmark,
  GitCompareArrows,
  FileCheck2,
  BarChart3,
  AlertTriangle,
  Download,
  Printer,
  Trash2,
  Search,
  Link2,
  Plus,
  X,
} from 'lucide-react';
import MisChart from './MisChart';
import {
  formatINR,
  formatDisplayDate,
  computeDashboardMetrics,
  computeLedgerBalances,
} from '../store/erpStore';
import { exportToCsv, exportToExcelHtml, printHtmlReport } from '../utils/exportUtils';
import type { BankStatementLine, ErpLmsStore, VoucherRecord } from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

/* ---------------- INVENTORY (Inward, Outward, Stock Summary & Valuation) ---------------- */
export function InventoryView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [tab, setTab] = useState<'summary' | 'movements'>('summary');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    sku: '',
    name: '',
    hsn: '8544',
    unit: 'Pcs',
    openingQty: 10,
    rate: 1500,
    gstRate: 18,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const item = {
      id: 'itm-' + Date.now(),
      sku: form.sku || `SKU-${store.inventory.length + 101}`,
      name: form.name.trim(),
      hsn: form.hsn || '8500',
      unit: form.unit || 'Pcs',
      openingQty: Number(form.openingQty) || 0,
      inQty: 0,
      outQty: 0,
      rate: Number(form.rate) || 0,
      gstRate: Number(form.gstRate) || 18,
      reorderLevel: 10,
    };
    updateStore((prev) => ({ ...prev, inventory: [item, ...prev.inventory] }));
    setForm({ sku: '', name: '', hsn: '8544', unit: 'Pcs', openingQty: 10, rate: 1500, gstRate: 18 });
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const filteredItems = store.inventory.filter(
    (it) => !q || it.name.toLowerCase().includes(q) || it.sku.toLowerCase().includes(q) || it.hsn.includes(q)
  );

  const stockMovements = store.vouchers.filter((v) => Boolean(v.itemName));
  const totalStockVal = store.inventory.reduce((sum, it) => {
    const closing = it.openingQty + it.inQty - it.outQty;
    return sum + closing * it.rate;
  }, 0);

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Inventory &amp; Stock Valuation</h1>
          <p className="text-xs text-slate-500">
            Stock Inward, Outward, HSN-wise Closing Summary &amp; Valuation
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('summary')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'summary' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Stock Summary
            </button>
            <button
              type="button"
              onClick={() => setTab('movements')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'movements' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Inward / Outward ({stockMovements.length})
            </button>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800">
            Valuation: {formatINR(totalStockVal)}
          </div>
          {tab === 'summary' && (
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? 'Close' : 'Add Item'}
            </button>
          )}
        </div>
      </div>

      {tab === 'summary' ? (
        <div className="space-y-4">
          {showForm && (
            <form
              onSubmit={handleAdd}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Package className="h-4 w-4 text-amber-600" /> Add Stock Item
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="HSN Code"
                  value={form.hsn}
                  onChange={(e) => setForm({ ...form, hsn: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Unit"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Qty"
                  value={form.openingQty}
                  onChange={(e) => setForm({ ...form, openingQty: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Rate ₹"
                  value={form.rate}
                  onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Add Item
                </button>
              </div>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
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
                  exportToExcelHtml(
                    'stock-valuation.xls',
                    'Inventory Stock Summary & Valuation',
                    ['SKU', 'Item', 'HSN', 'Opening', 'Inward', 'Outward', 'Closing', 'Rate', 'Value'],
                    filteredItems.map((it) => {
                      const cl = it.openingQty + it.inQty - it.outQty;
                      return [it.sku, it.name, it.hsn, it.openingQty, it.inQty, it.outQty, cl, it.rate, cl * it.rate];
                    })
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
                    <th className="py-2.5 pr-3">Item</th>
                    <th className="py-2.5 px-2">HSN</th>
                    <th className="py-2.5 px-2 text-right">Opening</th>
                    <th className="py-2.5 px-2 text-right">Inward</th>
                    <th className="py-2.5 px-2 text-right">Outward</th>
                    <th className="py-2.5 px-2 text-right">Closing</th>
                    <th className="py-2.5 pl-2 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((it) => {
                    const closing = it.openingQty + it.inQty - it.outQty;
                    const low = closing <= it.reorderLevel;
                    return (
                      <tr key={it.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-800">{it.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {it.sku} • {formatINR(it.rate)}/{it.unit}
                          </div>
                        </td>
                        <td className="py-3 px-2 font-mono text-[11px] text-slate-500">{it.hsn}</td>
                        <td className="py-3 px-2 text-right">{it.openingQty}</td>
                        <td className="py-3 px-2 text-right text-emerald-600">+{it.inQty}</td>
                        <td className="py-3 px-2 text-right text-rose-600">-{it.outQty}</td>
                        <td className="py-3 px-2 text-right font-bold">
                          <span className={low ? 'text-amber-600 inline-flex items-center gap-1' : 'text-slate-800'}>
                            {low && <AlertTriangle className="h-3 w-3" />}
                            {closing} {it.unit}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right font-semibold text-slate-800">
                          {formatINR(closing * it.rate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 px-2">Voucher</th>
                <th className="py-2 px-2">Direction</th>
                <th className="py-2 px-2">Stock Item</th>
                <th className="py-2 px-2">Party</th>
                <th className="py-2 pl-2 text-right">Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockMovements.map((v) => {
                const isIn = v.type === 'Purchase Invoice' || v.type === 'Credit Note';
                return (
                  <tr key={v.id}>
                    <td className="py-2.5 pr-3 text-slate-500">{formatDisplayDate(v.date)}</td>
                    <td className="py-2.5 px-2 font-semibold text-blue-600">{v.voucherNo}</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isIn ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isIn ? 'Stock Inward' : 'Stock Outward'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-medium text-slate-800">{v.itemName}</td>
                    <td className="py-2.5 px-2 text-slate-600">{v.party}</td>
                    <td className="py-2.5 pl-2 text-right font-bold">
                      {isIn ? '+' : '-'}
                      {v.qty || 1}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- BANKING, STATEMENTS & TRANSACTION MATCHING ---------------- */
export function BankingView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [form, setForm] = useState({ date: '2025-05-17', particulars: '', refNo: '', debit: '', credit: '' });
  const [filter, setFilter] = useState<'all' | 'reconciled' | 'unreconciled'>('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const metrics = computeDashboardMetrics(store);

  const toggleReconcile = (id: string) => {
    updateStore((prev) => ({
      ...prev,
      bankStatements: prev.bankStatements.map((b) =>
        b.id === id ? { ...b, reconciled: !b.reconciled } : b
      ),
    }));
  };

  const matchVoucher = (id: string, voucherNo: string) => {
    updateStore((prev) => ({
      ...prev,
      bankStatements: prev.bankStatements.map((b) =>
        b.id === id ? { ...b, matchedVoucher: voucherNo, reconciled: Boolean(voucherNo) } : b
      ),
    }));
  };

  const addStatementRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.particulars.trim()) return;
    const row: BankStatementLine = {
      id: 'bs-' + Date.now(),
      date: form.date,
      bankAccount: 'HDFC Bank Current A/c',
      particulars: form.particulars.toUpperCase(),
      refNo: form.refNo || 'TXN-' + Date.now().toString().slice(-6),
      debit: Number(form.debit) || 0,
      credit: Number(form.credit) || 0,
      matchedVoucher: '',
      reconciled: false,
    };
    updateStore((prev) => ({ ...prev, bankStatements: [row, ...prev.bankStatements] }));
    setForm({ date: '2025-05-17', particulars: '', refNo: '', debit: '', credit: '' });
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const visibleStatements = store.bankStatements.filter((b) => {
    if (filter === 'reconciled' && !b.reconciled) return false;
    if (filter === 'unreconciled' && b.reconciled) return false;
    if (!q) return true;
    return (
      b.particulars.toLowerCase().includes(q) ||
      b.refNo.toLowerCase().includes(q) ||
      b.matchedVoucher.toLowerCase().includes(q)
    );
  });

  const unreconciledCount = store.bankStatements.filter((b) => !b.reconciled).length;
  const unreconciledDiff = store.bankStatements
    .filter((b) => !b.reconciled)
    .reduce((sum, b) => sum + b.credit - b.debit, 0);

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Banking &amp; Reconciliation (BRS)</h1>
          <p className="text-xs text-slate-500">
            Bank Statements, Transaction Matching against Vouchers, and BRS Export
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-semibold text-purple-800">
            Book Balance: {formatINR(metrics.bankBalance)}
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
            Pending: {unreconciledCount} ({formatINR(unreconciledDiff)})
          </div>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Close' : 'Import Line'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {showForm && (
          <form
            onSubmit={addStatementRow}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Landmark className="h-4 w-4 text-purple-600" /> Add Bank Statement Line
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Particulars (e.g. NEFT CR - PATEL DIST)"
                value={form.particulars}
                onChange={(e) => setForm({ ...form, particulars: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <input
                type="text"
                placeholder="Cheque / UTR Ref No."
                value={form.refNo}
                onChange={(e) => setForm({ ...form, refNo: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Debit (Dr ₹)"
                  value={form.debit}
                  onChange={(e) => setForm({ ...form, debit: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Credit (Cr ₹)"
                  value={form.credit}
                  onChange={(e) => setForm({ ...form, credit: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Import Statement Line
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              placeholder="Search particulars or UTR..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            />
            <div className="flex items-center gap-1.5">
              {(['all', 'unreconciled', 'reconciled'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                    filter === f ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  exportToExcelHtml(
                    'bank-reconciliation.xls',
                    'Bank Reconciliation Statement (BRS)',
                    ['Date', 'Particulars', 'Ref No', 'Debit', 'Credit', 'Matched Voucher', 'Status'],
                    visibleStatements.map((b) => [
                      b.date,
                      b.particulars,
                      b.refNo,
                      b.debit,
                      b.credit,
                      b.matchedVoucher || '-',
                      b.reconciled ? 'Reconciled' : 'Pending',
                    ])
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
              >
                <Download className="h-3 w-3" /> Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-2">Date</th>
                  <th className="py-2.5 px-2">Particulars</th>
                  <th className="py-2.5 px-2">Match Voucher</th>
                  <th className="py-2.5 px-2 text-right">Debit</th>
                  <th className="py-2.5 px-2 text-right">Credit</th>
                  <th className="py-2.5 pl-2 text-right">BRS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleStatements.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-2 whitespace-nowrap text-slate-500">
                      {formatDisplayDate(b.date)}
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-semibold text-slate-800">{b.particulars}</div>
                      <div className="text-[11px] text-slate-400">{b.refNo}</div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-1">
                        <Link2 className="h-3 w-3 text-slate-400 shrink-0" />
                        <select
                          value={b.matchedVoucher}
                          onChange={(e) => matchVoucher(b.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] max-w-[140px]"
                        >
                          <option value="">Unmatched</option>
                          {store.vouchers.map((v) => (
                            <option key={v.id} value={v.voucherNo}>
                              {v.voucherNo} ({formatINR(v.amount)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right text-rose-600 font-medium">
                      {b.debit ? formatINR(b.debit) : '—'}
                    </td>
                    <td className="py-3 px-2 text-right text-emerald-600 font-medium">
                      {b.credit ? formatINR(b.credit) : '—'}
                    </td>
                    <td className="py-3 pl-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleReconcile(b.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          b.reconciled
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        <GitCompareArrows className="h-3 w-3" />
                        {b.reconciled ? 'Matched' : 'Match'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            bankStatements: prev.bankStatements.filter((x) => x.id !== b.id),
                          }))
                        }
                        className="ml-1 rounded-lg p-1 text-slate-400 hover:text-rose-600"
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
    </div>
  );
}

/* ---------------- REPORTS (Trial Balance, P&L, Balance Sheet, Day Book, Ledger Reports) ---------------- */
export function ReportsView({
  store,
  onSelectVoucher,
}: {
  store: ErpLmsStore;
  onSelectVoucher: (v: VoucherRecord) => void;
}) {
  const [tab, setTab] = useState<'tb' | 'pnl' | 'bs' | 'daybook' | 'ledger'>('tb');
  const [selectedLedger, setSelectedLedger] = useState(store.ledgers[0]?.name || '');
  const [dayBookFilter, setDayBookFilter] = useState('All');

  const metrics = computeDashboardMetrics(store);
  const ledgerBalances = computeLedgerBalances(store);

  const totalTbDr = ledgerBalances.reduce(
    (sum, b) => sum + (b.closingType === 'Dr' ? b.closingBalance : 0),
    0
  );
  const totalTbCr = ledgerBalances.reduce(
    (sum, b) => sum + (b.closingType === 'Cr' ? b.closingBalance : 0),
    0
  );

  const indirectExpenses =
    store.ledgers
      .filter((l) => l.group === 'Indirect Expenses' || l.group === 'Direct Expenses')
      .reduce((s, l) => s + l.openingBalance, 0) + metrics.currentExpenses;
  const netProfit = metrics.grossProfit - indirectExpenses;

  const ledgerEntries = store.vouchers.filter(
    (v) => v.party === selectedLedger || v.contraAccount === selectedLedger
  );

  const dayBookEntries =
    dayBookFilter === 'All'
      ? store.vouchers
      : store.vouchers.filter((v) => v.type === dayBookFilter);

  const exportReport = () => {
    if (tab === 'tb') {
      exportToExcelHtml(
        'trial-balance.xls',
        'Trial Balance',
        ['Ledger', 'Group', 'Debit Closing', 'Credit Closing'],
        ledgerBalances.map((b) => [
          b.ledger.name,
          b.ledger.group,
          b.closingType === 'Dr' ? b.closingBalance : 0,
          b.closingType === 'Cr' ? b.closingBalance : 0,
        ])
      );
    } else if (tab === 'daybook') {
      exportToCsv(
        'day-book.csv',
        ['Date', 'Voucher No', 'Type', 'Party', 'Counter A/c', 'Amount'],
        dayBookEntries.map((v) => [v.date, v.voucherNo, v.type, v.party, v.contraAccount || '-', v.amount])
      );
    } else if (tab === 'ledger') {
      exportToExcelHtml(
        `ledger-${selectedLedger.toLowerCase().replace(/\s+/g, '-')}.xls`,
        `Ledger Report: ${selectedLedger}`,
        ['Date', 'Voucher No', 'Type', 'Counter Account', 'Amount', 'Narration'],
        ledgerEntries.map((v) => [
          v.date,
          v.voucherNo,
          v.type,
          v.party === selectedLedger ? v.contraAccount || '-' : v.party,
          v.amount,
          v.narration,
        ])
      );
    } else {
      printHtmlReport(
        tab === 'pnl' ? 'Profit & Loss Statement' : 'Balance Sheet',
        'Learn & Practice ERP',
        `<p>Total Sales: ${formatINR(metrics.totalSalesRange)} | Total Purchases: ${formatINR(
          metrics.totalPurchasesRange
        )} | Gross Profit: ${formatINR(metrics.grossProfit)} | Net Profit: ${formatINR(netProfit)}</p>`
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Financial Reports</h1>
          <p className="text-xs text-slate-500">
            Trial Balance, Profit &amp; Loss, Balance Sheet, Day Book &amp; Ledger Statements
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                ['tb', 'Trial Balance'],
                ['pnl', 'Profit & Loss'],
                ['bs', 'Balance Sheet'],
                ['daybook', 'Day Book'],
                ['ledger', 'Ledger Report'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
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
            onClick={exportReport}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {tab === 'tb' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2 pr-3">Ledger Account</th>
                <th className="py-2 px-3">Group</th>
                <th className="py-2 px-3 text-right">Period Dr</th>
                <th className="py-2 px-3 text-right">Period Cr</th>
                <th className="py-2 px-3 text-right">Closing Dr (₹)</th>
                <th className="py-2 pl-3 text-right">Closing Cr (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledgerBalances.map((b) => (
                <tr key={b.ledger.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-semibold text-slate-800">{b.ledger.name}</td>
                  <td className="py-2.5 px-3 text-slate-500">{b.ledger.group}</td>
                  <td className="py-2.5 px-3 text-right text-slate-500">{formatINR(b.periodDr)}</td>
                  <td className="py-2.5 px-3 text-right text-slate-500">{formatINR(b.periodCr)}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-slate-800">
                    {b.closingType === 'Dr' ? formatINR(b.closingBalance) : '—'}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-semibold text-slate-800">
                    {b.closingType === 'Cr' ? formatINR(b.closingBalance) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold text-slate-900">
                <td colSpan={4} className="py-2.5 pr-3">
                  Trial Balance Totals
                </td>
                <td className="py-2.5 px-3 text-right">{formatINR(totalTbDr)}</td>
                <td className="py-2.5 pl-3 text-right">{formatINR(totalTbCr)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {tab === 'pnl' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Trading &amp; Indirect Expenses (Dr.)
            </h2>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Net Purchases (Less Returns)</span>
              <span className="font-semibold">{formatINR(metrics.totalPurchasesRange)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Direct &amp; Indirect Expenses (Salaries, Rent, Freight)</span>
              <span className="font-semibold">{formatINR(indirectExpenses)}</span>
            </div>
            <div className="flex justify-between text-xs border-t border-slate-100 pt-2 font-bold text-emerald-700">
              <span>Net Profit</span>
              <span>{formatINR(netProfit)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Income (Cr.)
            </h2>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Net Sales (Less Credit Notes)</span>
              <span className="font-semibold">{formatINR(metrics.totalSalesRange)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-600">Gross Profit</span>
              <span className="font-semibold text-purple-600">{formatINR(metrics.grossProfit)}</span>
            </div>
            <div className="flex justify-between text-xs border-t border-slate-100 pt-2 font-bold text-slate-900">
              <span>Gross Margin %</span>
              <span>{metrics.profitMargin}%</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'bs' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5 text-xs">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Liabilities &amp; Capital
            </h2>
            <div className="flex justify-between">
              <span className="text-slate-600">Proprietor Capital Account</span>
              <span className="font-semibold">{formatINR(2500000)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Sundry Creditors</span>
              <span className="font-semibold">
                {formatINR(
                  ledgerBalances
                    .filter((b) => b.ledger.group === 'Sundry Creditors')
                    .reduce((s, b) => s + b.closingBalance, 0)
                )}
              </span>
            </div>
            <div className="flex justify-between font-bold text-emerald-700 border-t border-slate-100 pt-2">
              <span>Current Period Net Profit</span>
              <span>{formatINR(netProfit)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5 text-xs">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              Assets
            </h2>
            <div className="flex justify-between">
              <span className="text-slate-600">Bank Balance (HDFC Current A/c)</span>
              <span className="font-semibold">{formatINR(metrics.bankBalance)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Cash-in-Hand</span>
              <span className="font-semibold">
                {formatINR(
                  ledgerBalances.find((b) => b.ledger.group === 'Cash-in-Hand')?.closingBalance || 85000
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Sundry Debtors</span>
              <span className="font-semibold">
                {formatINR(
                  ledgerBalances
                    .filter((b) => b.ledger.group === 'Sundry Debtors')
                    .reduce((s, b) => s + b.closingBalance, 0)
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Closing Stock Valuation</span>
              <span className="font-semibold">
                {formatINR(
                  store.inventory.reduce(
                    (s, i) => s + (i.openingQty + i.inQty - i.outQty) * i.rate,
                    0
                  )
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'daybook' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-800">Day Book Register</h2>
            <select
              value={dayBookFilter}
              onChange={(e) => setDayBookFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            >
              <option value="All">All Vouchers</option>
              <option>Sales Invoice</option>
              <option>Purchase Invoice</option>
              <option>Purchase Return</option>
              <option>Payment</option>
              <option>Receipt</option>
              <option>Contra</option>
              <option>Journal Entry</option>
              <option>Debit Note</option>
              <option>Credit Note</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 px-2">Voucher No.</th>
                  <th className="py-2 px-2">Type</th>
                  <th className="py-2 px-2">Party / Ledger</th>
                  <th className="py-2 pl-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dayBookEntries.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => onSelectVoucher(v)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="py-2.5 pr-3 text-slate-500">{formatDisplayDate(v.date)}</td>
                    <td className="py-2.5 px-2 font-semibold text-blue-600">{v.voucherNo}</td>
                    <td className="py-2.5 px-2">{v.type}</td>
                    <td className="py-2.5 px-2 font-medium text-slate-800">{v.party}</td>
                    <td className="py-2.5 pl-2 text-right font-bold">{formatINR(v.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-800">Ledger Statement</h2>
            <select
              value={selectedLedger}
              onChange={(e) => setSelectedLedger(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium"
            >
              {store.ledgers.map((l) => (
                <option key={l.id} value={l.name}>
                  {l.name} ({l.group})
                </option>
              ))}
            </select>
          </div>
          {ledgerEntries.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No vouchers posted for {selectedLedger} yet.
            </div>
          ) : (
            <div className="space-y-2">
              {ledgerEntries.map((pv) => (
                <div
                  key={pv.id}
                  onClick={() => onSelectVoucher(pv)}
                  className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs hover:bg-slate-100"
                >
                  <div>
                    <span className="font-semibold text-blue-600">{pv.voucherNo}</span>
                    <span className="ml-2 font-medium text-slate-700">{pv.type}</span>
                    <span className="ml-2 text-slate-400">
                      ({formatDisplayDate(pv.date)}) — {pv.narration}
                    </span>
                  </div>
                  <span className="font-bold text-slate-800">{formatINR(pv.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- EXPANDED MIS DASHBOARD (Sales, Purchases, Expenses, Profit, Cash Flow) ---------------- */
export function MisDashboardView({ store }: { store: ErpLmsStore }) {
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const metrics = computeDashboardMetrics(store);
  const netCashFlow =
    store.vouchers
      .filter((v) => v.type === 'Receipt' || v.type === 'Sales Invoice')
      .reduce((s, v) => s + v.amount, 0) -
    store.vouchers
      .filter((v) => v.type === 'Payment' || v.type === 'Purchase Invoice')
      .reduce((s, v) => s + v.amount, 0);

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" /> MIS &amp; Business Performance Analytics
          </h1>
          <p className="text-xs text-slate-500">
            Sales, Purchases, Expenses, Profit, Cash Flow &amp; Margin trends
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setChartType('line')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                chartType === 'line' ? 'bg-blue-600 text-white' : 'text-slate-600'
              }`}
            >
              Line
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                chartType === 'bar' ? 'bg-blue-600 text-white' : 'text-slate-600'
              }`}
            >
              Bar
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Print MIS Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Sales</div>
          <div className="mt-1 text-lg font-bold text-blue-600">
            {formatINR(metrics.totalSalesRange)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Purchases</div>
          <div className="mt-1 text-lg font-bold text-emerald-600">
            {formatINR(metrics.totalPurchasesRange)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Operating Expenses</div>
          <div className="mt-1 text-lg font-bold text-rose-600">
            {formatINR(metrics.currentExpenses + 210000)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Gross Profit ({metrics.profitMargin}%)</div>
          <div className="mt-1 text-lg font-bold text-purple-600">
            {formatINR(metrics.grossProfit)}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500">Net Cash Flow</div>
          <div className="mt-1 text-lg font-bold text-indigo-600">{formatINR(netCashFlow)}</div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs animate-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-slate-800">Sales, Purchases &amp; Expenses Trend</h2>
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Sales</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Purchases</span>
            {chartType === 'line' && (
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Expenses</span>
            )}
          </div>
        </div>
        <MisChart series={store.misSeries} variant={chartType} showExpenses />
      </div>
    </div>
  );
}

/* ---------------- GST & E-FILING ---------------- */
export function EFilingView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [search, setSearch] = useState('');
  const salesVouchers = store.vouchers.filter((v) => v.type === 'Sales Invoice');
  const purchaseVouchers = store.vouchers.filter((v) => v.type === 'Purchase Invoice');

  const salesTotal = salesVouchers.reduce((s, v) => s + Number(v.amount || 0), 0);
  const outputTax = salesVouchers.reduce((s, v) => s + Number(v.taxAmount || 0), 0);
  const purchaseTotal = purchaseVouchers.reduce((s, v) => s + Number(v.amount || 0), 0);
  const inputItc = purchaseVouchers.reduce((s, v) => s + Number(v.taxAmount || 0), 0);
  const netGstPayable = Math.max(0, outputTax - inputItc);

  const fileReturn = (id: string) => {
    const arn = 'AA240525' + Math.floor(1000000 + Math.random() * 8999999);
    updateStore((prev) => ({
      ...prev,
      gstFilings: prev.gstFilings.map((g) =>
        g.id === id
          ? {
              ...g,
              status: 'Filed',
              arn,
              filedOn: '2025-05-17',
              taxableValue: g.returnType === 'GSTR-1' ? salesTotal : netGstPayable,
              taxAmount: g.returnType === 'GSTR-1' ? outputTax : netGstPayable,
            }
          : g
      ),
    }));
  };

  const q = search.trim().toLowerCase();
  const filteredFilings = store.gstFilings.filter(
    (g) => !q || g.returnType.toLowerCase().includes(q) || g.period.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-indigo-600" /> GST &amp; E-Filing Preparation
          </h1>
          <p className="text-xs text-slate-500">
            Live GSTR-1 Outward Tax, GSTR-2B Eligible ITC, GSTR-3B Offset &amp; Practical Filing
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            exportToExcelHtml(
              'gst-summary-may2025.xls',
              'GST Summary & Return Preparation',
              ['Invoice No', 'Type', 'Party', 'Taxable Value', 'GST Amount', 'Total'],
              [...salesVouchers, ...purchaseVouchers].map((v) => [
                v.voucherNo,
                v.type,
                v.party,
                v.taxableAmount ?? v.amount - (v.taxAmount || 0),
                v.taxAmount || 0,
                v.amount,
              ])
            )
          }
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" /> Export GST Register
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Outward Sales (GSTR-1)</div>
          <div className="mt-1 text-lg font-bold text-slate-800">{formatINR(salesTotal)}</div>
          <div className="text-[11px] text-blue-600 font-semibold">Output GST: {formatINR(outputTax)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Inward Purchases (ITC)</div>
          <div className="mt-1 text-lg font-bold text-slate-800">{formatINR(purchaseTotal)}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Eligible ITC: {formatINR(inputItc)}</div>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
          <div className="text-xs text-indigo-700 font-medium">Net GST Payable (3B)</div>
          <div className="mt-1 text-lg font-bold text-indigo-900">{formatINR(netGstPayable)}</div>
          <div className="text-[11px] text-indigo-600">
            CGST: {formatINR(Math.round(netGstPayable / 2))} | SGST: {formatINR(netGstPayable - Math.round(netGstPayable / 2))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Returns Filed (Practice)</div>
          <div className="mt-1 text-lg font-bold text-emerald-600">
            {store.gstFilings.filter((g) => g.status === 'Filed').length} / {store.gstFilings.length}
          </div>
          <div className="text-[11px] text-slate-400">GSTR-1, GSTR-3B &amp; ITR</div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-800">Return Filing Register</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter return or period..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2.5 pr-3">Return</th>
                <th className="py-2.5 px-3">Period</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3">ARN / Ack No.</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFilings.map((g) => (
                <tr key={g.id}>
                  <td className="py-3 pr-3 font-bold text-slate-800">{g.returnType}</td>
                  <td className="py-3 px-3">{g.period}</td>
                  <td className="py-3 px-3 text-slate-500">{formatDisplayDate(g.dueDate)}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                    {g.arn || 'Pending Submission'}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        g.status === 'Filed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {g.status}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {g.status !== 'Filed' ? (
                      <button
                        type="button"
                        onClick={() => fileReturn(g.id)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                      >
                        File Return (Practice)
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Filed {formatDisplayDate(g.filedOn)}
                      </span>
                    )}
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

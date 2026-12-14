import { useState, useEffect } from 'react';
import {
  X,
  FileText,
  Play,
  Video,
  Copy,
  Check,
  CheckCircle2,
  Printer,
  HelpCircle,
  ExternalLink,
  Clock,
  User,
} from 'lucide-react';
import { formatINR, formatDisplayDate, getNextVoucherNumber } from '../store/erpStore';
import { getMediaBlob } from '../store/mediaDb';
import type {
  ErpLmsStore,
  LiveClassSession,
  PracticeCompany,
  SampleDocumentExercise,
  StudyMaterial,
  VideoLecture,
  VoucherRecord,
  VoucherType,
} from '../types/erp';

interface VoucherEntryModalProps {
  isOpen: boolean;
  initialType: VoucherType;
  editingVoucher?: VoucherRecord | null;
  store: ErpLmsStore;
  onClose: () => void;
  onSave: (voucher: VoucherRecord, isEdit: boolean) => void;
}

const ALL_VOUCHER_TYPES: VoucherType[] = [
  'Sales Invoice',
  'Purchase Invoice',
  'Purchase Return',
  'Payment',
  'Receipt',
  'Contra',
  'Journal Entry',
  'Debit Note',
  'Credit Note',
];

export function VoucherEntryModal({
  isOpen,
  initialType,
  editingVoucher,
  store,
  onClose,
  onSave,
}: VoucherEntryModalProps) {
  const [type, setType] = useState<VoucherType>(initialType);
  const [party, setParty] = useState('');
  const [contraAccount, setContraAccount] = useState('HDFC Bank Current A/c');
  const [date, setDate] = useState('2025-05-17');
  const [itemName, setItemName] = useState(store.inventory[0]?.name || '');
  const [qty, setQty] = useState(1);
  const [gstRate, setGstRate] = useState(18);
  const [gstType, setGstType] = useState<'Intra-State' | 'Inter-State'>('Intra-State');
  const [amount, setAmount] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [narration, setNarration] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (editingVoucher) {
      setType(editingVoucher.type);
      setParty(editingVoucher.party);
      setContraAccount(editingVoucher.contraAccount || 'HDFC Bank Current A/c');
      setDate(editingVoucher.date);
      setItemName(editingVoucher.itemName || store.inventory[0]?.name || '');
      setQty(editingVoucher.qty || 1);
      setGstType(editingVoucher.gstType || 'Intra-State');
      setAmount(String(editingVoucher.amount));
      setReferenceNo(editingVoucher.referenceNo || '');
      setNarration(editingVoucher.narration);
      return;
    }

    setType(initialType);
    const defaultParty =
      initialType === 'Sales Invoice' || initialType === 'Receipt' || initialType === 'Credit Note'
        ? store.ledgers.find((l) => l.group === 'Sundry Debtors')?.name || ''
        : initialType === 'Purchase Invoice' ||
          initialType === 'Purchase Return' ||
          initialType === 'Payment' ||
          initialType === 'Debit Note'
        ? store.ledgers.find((l) => l.group === 'Sundry Creditors')?.name || ''
        : initialType === 'Contra'
        ? store.ledgers.find((l) => l.group === 'Cash-in-Hand')?.name || 'Cash-in-Hand'
        : store.ledgers.find((l) => l.group === 'Indirect Expenses')?.name || '';
    setParty(defaultParty);

    const defaultContra =
      initialType === 'Sales Invoice' || initialType === 'Credit Note'
        ? 'GST Sales A/c'
        : initialType === 'Purchase Invoice' ||
          initialType === 'Purchase Return' ||
          initialType === 'Debit Note'
        ? 'GST Purchase A/c'
        : 'HDFC Bank Current A/c';
    setContraAccount(defaultContra);
    setAmount('');
    setReferenceNo('');
    setNarration('');
  }, [initialType, editingVoucher, isOpen, store.ledgers, store.inventory]);

  if (!isOpen) return null;

  const isInventoryVoucher =
    type === 'Sales Invoice' ||
    type === 'Purchase Invoice' ||
    type === 'Purchase Return' ||
    type === 'Debit Note' ||
    type === 'Credit Note';

  const selectedItem = store.inventory.find((i) => i.name === itemName);
  const numericAmount = Number(amount) || 0;
  const computedTax = isInventoryVoucher
    ? Math.round((numericAmount * gstRate) / (100 + gstRate))
    : 0;
  const computedTaxable = Math.max(0, numericAmount - computedTax);

  const handleItemOrQtyChange = (newItemName: string, newQty: number) => {
    setItemName(newItemName);
    setQty(newQty);
    const found = store.inventory.find((i) => i.name === newItemName);
    if (found && newQty > 0) {
      setGstRate(found.gstRate || 18);
      setAmount(String(found.rate * newQty));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!party.trim()) {
      setError('Please select a Party / Debit Ledger.');
      return;
    }
    if (!contraAccount.trim()) {
      setError('Please select a Contra / Credit Ledger.');
      return;
    }
    if (party === contraAccount) {
      setError('Debit and Credit accounts cannot be identical.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    const voucherNo = editingVoucher
      ? editingVoucher.voucherNo
      : getNextVoucherNumber(store.vouchers, type);

    onSave(
      {
        id: editingVoucher ? editingVoucher.id : 'v-' + Date.now(),
        type,
        voucherNo,
        party,
        contraAccount,
        amount: numericAmount,
        taxableAmount: computedTaxable,
        taxAmount: computedTax,
        gstType: isInventoryVoucher ? gstType : undefined,
        date,
        status: 'Posted',
        referenceNo: referenceNo.trim() || undefined,
        narration: narration.trim() || `${type} recorded in Learn & Practice ERP`,
        ...(isInventoryVoucher ? { itemName, qty: Number(qty) || 1 } : {}),
      },
      Boolean(editingVoucher)
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col animate-modal">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-800">
              {editingVoucher ? `Edit ${editingVoucher.voucherNo}` : 'Record Practical Voucher'}
            </h3>
            <p className="text-xs text-slate-500">
              Double-entry validated &amp; saved immediately to localStorage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Voucher Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as VoucherType)}
                disabled={Boolean(editingVoucher)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {ALL_VOUCHER_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ref / Bill No.</label>
              <input
                type="text"
                placeholder="e.g. INV/812"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {type === 'Contra' ? 'Deposit / Destination A/c (Dr.)' : 'Party / Primary Ledger'}
              </label>
              <select
                value={party}
                onChange={(e) => setParty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                required
              >
                <option value="">Select Ledger...</option>
                {store.ledgers.map((l) => (
                  <option key={l.id} value={l.name}>
                    {l.name} ({l.group})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {type === 'Contra'
                  ? 'Source Bank / Cash A/c (Cr.)'
                  : 'Counter / Bank / Sales / Purchase A/c'}
              </label>
              <select
                value={contraAccount}
                onChange={(e) => setContraAccount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                required
              >
                {store.ledgers.map((l) => (
                  <option key={l.id} value={l.name}>
                    {l.name} ({l.group})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isInventoryVoucher && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/70">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Stock Item</label>
                <select
                  value={itemName}
                  onChange={(e) => handleItemOrQtyChange(e.target.value, qty)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {store.inventory.map((it) => (
                    <option key={it.id} value={it.name}>
                      {it.name} ({formatINR(it.rate)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Qty ({selectedItem?.unit || 'Nos'})
                </label>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => handleItemOrQtyChange(itemName, Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">GST Supply</label>
                <select
                  value={gstType}
                  onChange={(e) => setGstType(e.target.value as 'Intra-State' | 'Inter-State')}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="Intra-State">CGST+SGST</option>
                  <option value="Inter-State">IGST</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Total Amount (₹) {isInventoryVoucher ? `(Incl. ${gstRate}% GST)` : ''}
            </label>
            <input
              type="number"
              min={1}
              placeholder="e.g. 45000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              required
            />
            {isInventoryVoucher && numericAmount > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-slate-500">
                <span>Taxable: {formatINR(computedTaxable)}</span>
                <span>
                  {gstType === 'Intra-State'
                    ? `CGST: ${formatINR(Math.round(computedTax / 2))} + SGST: ${formatINR(
                        computedTax - Math.round(computedTax / 2)
                      )}`
                    : `IGST: ${formatINR(computedTax)}`}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Narration / Document Remarks
            </label>
            <input
              type="text"
              placeholder="e.g. Being goods sold against real bill #..."
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              {editingVoucher ? 'Update Voucher' : 'Post Voucher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function VoucherDetailModal({
  voucher,
  company,
  onClose,
}: {
  voucher: VoucherRecord | null;
  company?: PracticeCompany;
  onClose: () => void;
}) {
  if (!voucher) return null;
  const taxable =
    voucher.taxableAmount !== undefined
      ? voucher.taxableAmount
      : Math.max(0, voucher.amount - (voucher.taxAmount || 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-modal">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {voucher.status}
            </span>
            <h3 className="mt-1 text-base font-bold text-slate-800">
              {voucher.type} — {voucher.voucherNo}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
            <div className="font-bold text-slate-800">{company?.name}</div>
            <div className="text-slate-500">
              GSTIN: {company?.gstin} | {company?.address}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 p-3">
              <div className="text-slate-400">Primary Party / Account</div>
              <div className="mt-0.5 font-semibold text-slate-800">{voucher.party}</div>
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <div className="text-slate-400">Voucher Date &amp; Ref</div>
              <div className="mt-0.5 font-semibold text-slate-800">
                {formatDisplayDate(voucher.date)} {voucher.referenceNo ? `• ${voucher.referenceNo}` : ''}
              </div>
            </div>
          </div>

          {voucher.contraAccount && (
            <div className="rounded-xl border border-slate-100 p-3 flex justify-between">
              <span className="text-slate-400">Counter / Offset Ledger</span>
              <span className="font-semibold text-slate-800">{voucher.contraAccount}</span>
            </div>
          )}

          {voucher.itemName && (
            <div className="rounded-xl border border-slate-200 p-3 space-y-1">
              <div className="flex justify-between font-semibold text-slate-700">
                <span>
                  {voucher.itemName} (Qty: {voucher.qty})
                </span>
                <span>{formatINR(taxable)}</span>
              </div>
              {voucher.taxAmount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>
                    {voucher.gstType === 'Inter-State'
                      ? 'Included IGST (18%)'
                      : 'Included GST (CGST 9% + SGST 9%)'}
                  </span>
                  <span>{formatINR(voucher.taxAmount)}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-blue-50/70 px-4 py-3">
            <span className="font-semibold text-blue-900">Net Voucher Value</span>
            <span className="text-base font-bold text-blue-700">{formatINR(voucher.amount)}</span>
          </div>

          <div>
            <div className="text-slate-400 mb-1">Narration</div>
            <div className="rounded-xl bg-slate-50 p-3 text-slate-700">{voucher.narration}</div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 bg-slate-50/60">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function SampleDocumentModal({
  doc,
  onClose,
}: {
  doc: SampleDocumentExercise | null;
  onClose: () => void;
}) {
  if (!doc) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {doc.category} • {doc.docNumber}
            </span>
            <h3 className="mt-1 text-base font-bold text-slate-800">{doc.title}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto text-xs">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
            <div className="font-bold text-amber-900 mb-1">Practical Exercise Instructions</div>
            <p className="text-amber-800 leading-relaxed">{doc.instructions}</p>
          </div>

          {doc.fileDataUrl && doc.fileMime?.startsWith('image/') && (
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
              <img src={doc.fileDataUrl} alt={doc.title} className="max-h-72 mx-auto rounded-lg object-contain" />
            </div>
          )}

          {doc.fileDataUrl && doc.fileMime === 'application/pdf' && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
              <span className="font-semibold text-slate-700">Attached PDF: {doc.fileName}</span>
              <a
                href={doc.fileDataUrl}
                download={doc.fileName || 'sample-doc.pdf'}
                className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white"
              >
                Download PDF
              </a>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/60">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white p-2.5 border border-slate-100">
                <div className="text-slate-400">Party / Bank</div>
                <div className="font-bold text-slate-800">{doc.partyName}</div>
              </div>
              <div className="rounded-lg bg-white p-2.5 border border-slate-100">
                <div className="text-slate-400">Document Amount &amp; Date</div>
                <div className="font-bold text-slate-800">
                  {formatINR(doc.amount)} • {formatDisplayDate(doc.docDate)}
                </div>
              </div>
              {doc.fields.map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white p-2.5 border border-slate-100">
                  <div className="text-slate-400">{k}</div>
                  <div className="font-semibold text-slate-800">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 bg-slate-50">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            <Printer className="h-3.5 w-3.5" /> Print Document
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function PdfPreviewModal({
  material,
  onClose,
}: {
  material: StudyMaterial | null;
  onClose: () => void;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let activeUrl: string | null = null;
    if (material?.mediaKey) {
      getMediaBlob(material.mediaKey)
        .then((blob) => {
          if (blob) {
            activeUrl = URL.createObjectURL(blob);
            setBlobUrl(activeUrl);
          }
        })
        .catch(() => setBlobUrl(null));
    } else {
      setBlobUrl(null);
    }
    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [material]);

  if (!material) return null;

  const handleDownload = () => {
    if (blobUrl) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = material.fileName || `${material.title.toLowerCase().replace(/\s+/g, '-')}.pdf`;
      a.click();
      return;
    }
    const lines = [
      'LEARN & PRACTICE — PRACTICAL ACCOUNTING WORKBOOK',
      '================================================',
      `Title: ${material.title}`,
      `Module: ${material.module}`,
      `File Size: ${material.size}`,
      '',
      'Summary:',
      material.summary,
      '',
      material.sampleDocTitle || '',
      ...(material.sampleFields || []).map(([k, v]) => `- ${k}: ${v}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${material.title.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{material.title}</h3>
              <p className="text-xs text-slate-500">
                {material.type} • {material.size} • Module: {material.module}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {blobUrl ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden h-[420px] bg-slate-100">
              <iframe title={material.title} src={blobUrl} className="w-full h-full" />
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/70">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Practical Notes Overview
                </div>
                <p className="text-sm leading-relaxed text-slate-700">{material.summary}</p>
              </div>

              {material.sampleFields && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                  <div className="text-xs font-bold text-blue-900 mb-2.5">
                    {material.sampleDocTitle}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {material.sampleFields.map(([label, val]) => (
                      <div key={label} className="rounded-lg bg-white p-2.5 border border-blue-100/80">
                        <div className="text-[11px] text-slate-400">{label}</div>
                        <div className="text-xs font-semibold text-slate-800">{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {blobUrl ? 'Download PDF' : 'Download Practice Sheet'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Done Reading
          </button>
        </div>
      </div>
    </div>
  );
}

export function VideoPlayerModal({
  video,
  onClose,
  onToggleWatched,
}: {
  video: VideoLecture | null;
  onClose: () => void;
  onToggleWatched: (id: string) => void;
}) {
  const [playing, setPlaying] = useState(true);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    let activeUrl: string | null = null;
    if (video?.mediaKey) {
      getMediaBlob(video.mediaKey)
        .then((blob) => {
          if (blob) {
            activeUrl = URL.createObjectURL(blob);
            setVideoBlobUrl(activeUrl);
          }
        })
        .catch(() => setVideoBlobUrl(null));
    } else {
      setVideoBlobUrl(null);
    }
    return () => {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [video]);

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-800">{video.title}</h3>
            <p className="text-xs text-slate-500">
              Uploaded Lecture • {video.instructor} • {video.duration}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {videoBlobUrl ? (
          <div className="bg-black">
            <video src={videoBlobUrl} controls autoPlay className="w-full max-h-72 mx-auto" />
          </div>
        ) : (
          <div
            className={`relative flex h-64 flex-col items-center justify-center bg-gradient-to-br ${
              video.gradient || 'from-blue-700 to-slate-900'
            } text-white p-6 shrink-0`}
          >
            <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium">
              Recorded Video Lecture • HD 1080p
            </span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md ring-2 ring-white/40 hover:scale-105 transition"
            >
              <Play className="h-7 w-7 fill-white text-white ml-0.5" />
            </button>
            <div className="mt-3 text-sm font-semibold">
              {playing ? 'Playing Lecture: ' : 'Paused: '}
              {video.title}
            </div>
            {video.videoUrl && (
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white/20 px-3 py-1 text-xs font-semibold hover:bg-white/30"
              >
                Open Recording Link <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <div className="mt-4 w-full max-w-md">
              <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-white ${
                    playing ? 'w-2/5 animate-pulse' : 'w-2/5'
                  }`}
                />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-white/80">
                <span>16:24</span>
                <span>{video.duration}</span>
              </div>
            </div>
          </div>
        )}

        <div className="p-5 space-y-3 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Lecture Chapters</span>
            <button
              type="button"
              onClick={() => onToggleWatched(video.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                video.watched
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {video.watched ? 'Completed' : 'Mark as Watched'}
            </button>
          </div>
          <ul className="space-y-1.5">
            {(video.chapters || []).map((ch) => (
              <li
                key={ch}
                className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700"
              >
                <Clock className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                <span>{ch}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function ZoomJoinModal({
  liveClass,
  onClose,
  canRecord,
  isRecording,
  elapsedFormatted,
  onStartRecording,
  onStopRecording,
}: {
  liveClass: LiveClassSession | null;
  onClose: () => void;
  canRecord?: boolean;
  isRecording?: boolean;
  elapsedFormatted?: string;
  onStartRecording?: (title: string, module?: string, classId?: string) => void;
  onStopRecording?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [embedRoom, setEmbedRoom] = useState(false);
  if (!liveClass) return null;

  const isJitsi = liveClass.zoomUrl.includes('meet.jit.si');

  const copyInvite = () => {
    navigator.clipboard?.writeText(liveClass.zoomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className={`w-full ${embedRoom && isJitsi ? 'max-w-4xl' : 'max-w-md'} rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-modal`}>
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs text-blue-100">{liveClass.platform || 'Zoom Live Class'}</div>
              <h3 className="text-base font-bold">{liveClass.title}</h3>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        {embedRoom && isJitsi ? (
          <div className="bg-slate-900">
            <iframe
              src={liveClass.zoomUrl}
              title={liveClass.title}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="w-full h-[460px] border-0"
            />
          </div>
        ) : (
          <div className="p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-slate-500 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> Host / Instructor
              </span>
              <span className="font-semibold text-slate-800">{liveClass.instructor}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-slate-500">Schedule</span>
              <span className="font-semibold text-slate-800">
                {liveClass.date} • {liveClass.time}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <div className="min-w-0 pr-2">
                <div className="text-slate-500">Meeting ID / Join URL</div>
                <div className="truncate font-mono text-xs font-bold text-slate-800">
                  {liveClass.meetingId}
                </div>
              </div>
              <button
                type="button"
                onClick={copyInvite}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Link Copied' : 'Copy Link'}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <span className="text-slate-500">Passcode</span>
              <span className="font-mono font-bold text-slate-800">{liveClass.passcode}</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 bg-slate-50">
          {canRecord && onStartRecording && onStopRecording ? (
            isRecording ? (
              <button
                type="button"
                onClick={onStopRecording}
                className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 animate-pulse"
              >
                Stop &amp; Auto-Save ({elapsedFormatted})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartRecording(liveClass.title, 'Taught Notes', liveClass.id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Record Lecture
              </button>
            )
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Close
            </button>
            {isJitsi && (
              <button
                type="button"
                onClick={() => setEmbedRoom((v) => !v)}
                className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                {embedRoom ? 'Hide Room' : 'Open In-App'}
              </button>
            )}
            <a
              href={liveClass.zoomUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {isJitsi ? 'Open Meeting Tab' : 'Launch Zoom'} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-modal">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-800">Learn &amp; Practice Guide</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5 space-y-3 text-xs leading-relaxed text-slate-600">
          <p>
            <strong className="text-slate-800">1. Zoom &amp; Online Meetings:</strong> Launch a
            live Zoom or instant browser video meeting from <em>Zoom &amp; Live Meetings</em>, and
            click <em>Record Lecture</em> to auto-save the session directly to{' '}
            <em>Video Lectures</em> and your Dashboard.
          </p>
          <p>
            <strong className="text-slate-800">2. Sample Documents:</strong> Attach real sample
            bills, statements, challans, and reference files for students to view, print, and
            download.
          </p>
          <p>
            <strong className="text-slate-800">3. Students &amp; Backup:</strong> Manage student
            accounts under <em>Students</em> / <em>Users &amp; Roles</em> and export/restore all
            data anytime from <em>Backup &amp; Restore</em>.
          </p>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 flex justify-end bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

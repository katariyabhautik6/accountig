import type {
  DashboardMetrics,
  EnvironmentMode,
  ErpLmsStore,
  LedgerAccount,
  NotificationItem,
  VoucherRecord,
  VoucherType,
} from '../types/erp';

export function makeNotification(
  title: string,
  desc: string,
  category: NotificationItem['category'] = 'System'
): NotificationItem {
  return {
    id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    title,
    desc,
    category,
    time: 'Just now',
    unread: true,
  };
}

export const LIVE_STORAGE_KEY = 'learn_practice_erp_live_v1';
export const SANDBOX_STORAGE_KEY = 'learn_practice_erp_sandbox_v1';
export const ENV_MODE_KEY = 'learn_practice_erp_env_mode_v1';

export function getStorageKey(mode: EnvironmentMode): string {
  return mode === 'sandbox' ? SANDBOX_STORAGE_KEY : LIVE_STORAGE_KEY;
}

export function loadEnvMode(): EnvironmentMode {
  try {
    const val = localStorage.getItem(ENV_MODE_KEY);
    return val === 'sandbox' ? 'sandbox' : 'live';
  } catch {
    return 'live';
  }
}

export function saveEnvMode(mode: EnvironmentMode): void {
  try {
    localStorage.setItem(ENV_MODE_KEY, mode);
  } catch {
    // ignore
  }
}

export function formatINR(value: number): string {
  const num = Number(value) || 0;
  return '₹ ' + num.toLocaleString('en-IN');
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const VOUCHER_PREFIX: Record<VoucherType, string> = {
  'Sales Invoice': 'SI',
  'Purchase Invoice': 'PI',
  'Purchase Return': 'PR',
  Payment: 'PY',
  Receipt: 'RC',
  Contra: 'CN',
  'Journal Entry': 'JE',
  'Debit Note': 'DN',
  'Credit Note': 'CR',
};

export function getNextVoucherNumber(vouchers: VoucherRecord[], type: VoucherType): string {
  const prefix = VOUCHER_PREFIX[type] || 'VC';
  const count = vouchers.filter((v) => v.type === type).length;
  return `${prefix}-2025-${String(count + 51).padStart(3, '0')}`;
}

export function getSeedData(): ErpLmsStore {
  return {
    activeRole: 'Admin',
    isAuthenticated: true,
    activeUserName: 'Prof. R. K. Shah',
    activeUserEmail: 'admin@learnpractice.in',
    activeCompanyId: 'comp-1',
    instituteName: 'Learn & Practice Institute of Practical Accounting',
    experienceYears: 37,
    companies: [
      {
        id: 'comp-1',
        name: 'Shree Ganesh Trading Co.',
        gstin: '24AABCS1429B1Z5',
        pan: 'AABCS1429B',
        state: 'Gujarat',
        fy: '2025-26',
        address: '402, Trade Center, CG Road, Ahmedabad - 380009',
        email: 'accounts@shreeganeshtrading.in',
        phone: '+91 98250 12345',
      },
      {
        id: 'comp-2',
        name: 'Navkar Industrial Supplies Pvt. Ltd.',
        gstin: '24AAACN4821K1Z2',
        pan: 'AAACN4821K',
        state: 'Gujarat',
        fy: '2025-26',
        address: 'GIDC Phase III, Vatva, Ahmedabad - 382445',
        email: 'finance@navkarindustrial.in',
        phone: '+91 98980 54321',
      },
    ],
    ledgers: [
      { id: 'led-1', name: 'Shree Enterprises', group: 'Sundry Debtors', gstin: '24AAECS2911P1Z8', openingBalance: 125000, type: 'Dr', phone: '98251 11223', email: 'billing@shreeent.in', city: 'Ahmedabad' },
      { id: 'led-2', name: 'Mahesh & Co.', group: 'Sundry Debtors', gstin: '24AABFM8812R1Z1', openingBalance: 95000, type: 'Dr', phone: '98252 44556', email: 'accounts@maheshco.in', city: 'Surat' },
      { id: 'led-3', name: 'Patel Distributors', group: 'Sundry Debtors', gstin: '24AAACP1029M1Z4', openingBalance: 180000, type: 'Dr', phone: '98790 99887', email: 'patel.dist@gmail.com', city: 'Vadodara' },
      { id: 'led-4', name: 'Om Traders', group: 'Sundry Creditors', gstin: '24AAACO3341L1Z9', openingBalance: 82000, type: 'Cr', phone: '98240 66778', email: 'sales@omtraders.in', city: 'Rajkot' },
      { id: 'led-5', name: 'Star Suppliers', group: 'Sundry Creditors', gstin: '24AABCS7742D1Z3', openingBalance: 64000, type: 'Cr', phone: '99099 33221', email: 'orders@starsuppliers.in', city: 'Ahmedabad' },
      { id: 'led-6', name: 'Gujarat Hardware Mart', group: 'Sundry Creditors', gstin: '24AAACG5510E1Z6', openingBalance: 110000, type: 'Cr', phone: '97250 88990', email: 'ghm@gujarathardware.in', city: 'Gandhinagar' },
      { id: 'led-7', name: 'HDFC Bank Current A/c', group: 'Bank Accounts', gstin: '', openingBalance: 1269050, type: 'Dr', phone: '-', city: 'Ahmedabad' },
      { id: 'led-12', name: 'Cash-in-Hand', group: 'Cash-in-Hand', gstin: '', openingBalance: 85000, type: 'Dr', phone: '-', city: 'Ahmedabad' },
      { id: 'led-8', name: 'Salaries A/c', group: 'Indirect Expenses', gstin: '', openingBalance: 150000, type: 'Dr', phone: '-', city: '-' },
      { id: 'led-9', name: 'Office Rent A/c', group: 'Indirect Expenses', gstin: '', openingBalance: 60000, type: 'Dr', phone: '-', city: '-' },
      { id: 'led-13', name: 'Freight & Cartage', group: 'Direct Expenses', gstin: '', openingBalance: 18500, type: 'Dr', phone: '-', city: '-' },
      { id: 'led-14', name: 'GST Sales A/c', group: 'Sales Accounts', gstin: '', openingBalance: 0, type: 'Cr', phone: '-', city: '-' },
      { id: 'led-15', name: 'GST Purchase A/c', group: 'Purchase Accounts', gstin: '', openingBalance: 0, type: 'Dr', phone: '-', city: '-' },
      { id: 'led-10', name: 'CGST Output 9%', group: 'Duties & Taxes', gstin: '', openingBalance: 0, type: 'Cr', phone: '-', city: '-' },
      { id: 'led-11', name: 'SGST Output 9%', group: 'Duties & Taxes', gstin: '', openingBalance: 0, type: 'Cr', phone: '-', city: '-' },
      { id: 'led-16', name: 'Proprietor Capital A/c', group: 'Capital Account', gstin: '', openingBalance: 2500000, type: 'Cr', phone: '-', city: 'Ahmedabad' },
    ],
    inventory: [
      { id: 'itm-1', sku: 'EL-101', name: 'Industrial Copper Cable (100m)', hsn: '8544', unit: 'Roll', openingQty: 120, inQty: 80, outQty: 65, rate: 4500, gstRate: 18, reorderLevel: 40 },
      { id: 'itm-2', sku: 'SW-204', name: '3-Phase Distribution Panel', hsn: '8537', unit: 'Pcs', openingQty: 35, inQty: 25, outQty: 18, rate: 12500, gstRate: 18, reorderLevel: 15 },
      { id: 'itm-3', sku: 'MT-310', name: 'Induction Motor 5HP', hsn: '8501', unit: 'Nos', openingQty: 22, inQty: 18, outQty: 14, rate: 18500, gstRate: 18, reorderLevel: 10 },
      { id: 'itm-4', sku: 'LT-405', name: 'LED High Bay Fixture 150W', hsn: '9405', unit: 'Pcs', openingQty: 150, inQty: 100, outQty: 120, rate: 3200, gstRate: 18, reorderLevel: 50 },
      { id: 'itm-5', sku: 'BR-502', name: 'SKF Heavy Duty Bearing Set', hsn: '8482', unit: 'Box', openingQty: 80, inQty: 60, outQty: 45, rate: 2400, gstRate: 18, reorderLevel: 25 },
      { id: 'itm-6', sku: 'PP-612', name: 'PVC Conduit Pipe 25mm (Bundle)', hsn: '3917', unit: 'Bdl', openingQty: 200, inQty: 150, outQty: 190, rate: 1250, gstRate: 18, reorderLevel: 60 },
    ],
    salesOrders: [
      { id: 'so-1', orderNo: 'SO-2025-034', date: '2025-05-14', party: 'Shree Enterprises', item: 'Industrial Copper Cable (100m)', qty: 10, rate: 4500, amount: 45000, status: 'Converted to Invoice', notes: 'Urgent delivery CG Road site' },
      { id: 'so-2', orderNo: 'SO-2025-035', date: '2025-05-16', party: 'Patel Distributors', item: '3-Phase Distribution Panel', qty: 6, rate: 12500, amount: 75000, status: 'Pending Dispatch', notes: 'Include test certificate' },
      { id: 'so-3', orderNo: 'SO-2025-036', date: '2025-05-17', party: 'Mahesh & Co.', item: 'LED High Bay Fixture 150W', qty: 20, rate: 3200, amount: 64000, status: 'Approved', notes: '30 days credit term' },
    ],
    deliveryChallans: [
      { id: 'dc-1', challanNo: 'DC-2025-088', date: '2025-05-16', dispatchNo: 'DSP-2025-041', party: 'Shree Enterprises', vehicleNo: 'GJ-01-AB-4512', itemsSummary: '10 Rolls Copper Cable', status: 'Invoiced' },
      { id: 'dc-2', challanNo: 'DC-2025-089', date: '2025-05-17', dispatchNo: 'DSP-2025-042', party: 'Patel Distributors', vehicleNo: 'GJ-05-XY-7821', itemsSummary: '6 Pcs Distribution Panel', status: 'Dispatched', sourceAmount: 75000, sourceItem: '3-Phase Distribution Panel', sourceQty: 6 },
    ],
    purchaseOrders: [
      { id: 'po-1', orderNo: 'PO-2025-029', date: '2025-05-13', party: 'Om Traders', item: 'PVC Conduit Pipe 25mm (Bundle)', qty: 26, rate: 1250, amount: 32500, status: 'Billed', notes: 'Delivered to Vatva godown' },
      { id: 'po-2', orderNo: 'PO-2025-030', date: '2025-05-17', party: 'Star Suppliers', item: 'Induction Motor 5HP', qty: 5, rate: 18500, amount: 92500, status: 'Open', notes: 'Standard 18% GST extra' },
    ],
    vouchers: [
      { id: 'v-1', type: 'Sales Invoice', voucherNo: 'SI-2025-055', party: 'Shree Enterprises', contraAccount: 'GST Sales A/c', amount: 45000, taxableAmount: 38136, taxAmount: 6864, gstType: 'Intra-State', date: '2025-05-17', status: 'Posted', narration: 'Being goods sold against DC-2025-088 (18% GST incl.)', referenceNo: 'DC-2025-088', itemName: 'Industrial Copper Cable (100m)', qty: 10 },
      { id: 'v-2', type: 'Purchase Invoice', voucherNo: 'PI-2025-043', party: 'Om Traders', contraAccount: 'GST Purchase A/c', amount: 32500, taxableAmount: 27542, taxAmount: 4958, gstType: 'Intra-State', date: '2025-05-17', status: 'Posted', narration: 'Being purchase bill entered against PO-2025-029', referenceNo: 'OM/25-26/812', itemName: 'PVC Conduit Pipe 25mm (Bundle)', qty: 26 },
      { id: 'v-3', type: 'Receipt', voucherNo: 'RC-2025-072', party: 'Mahesh & Co.', contraAccount: 'HDFC Bank Current A/c', amount: 25000, taxableAmount: 25000, taxAmount: 0, date: '2025-05-16', status: 'Posted', narration: 'NEFT receipt against pending invoice via HDFC Bank', referenceNo: 'HDFCN5202505161', paymentMode: 'HDFC Bank Current A/c' },
      { id: 'v-4', type: 'Payment', voucherNo: 'PY-2025-066', party: 'Star Suppliers', contraAccount: 'HDFC Bank Current A/c', amount: 18750, taxableAmount: 18750, taxAmount: 0, date: '2025-05-16', status: 'Posted', narration: 'RTGS payment towards bill #SS-902', referenceNo: 'HDFCR5202505168', paymentMode: 'HDFC Bank Current A/c' },
      { id: 'v-5', type: 'Journal Entry', voucherNo: 'JE-2025-031', party: 'Salaries A/c', contraAccount: 'HDFC Bank Current A/c', amount: 75000, taxableAmount: 75000, taxAmount: 0, date: '2025-05-15', status: 'Posted', narration: 'Staff salary provision & transfer for May 2025', referenceNo: 'SAL-20250515' },
      { id: 'v-6', type: 'Sales Invoice', voucherNo: 'SI-2025-054', party: 'Patel Distributors', contraAccount: 'GST Sales A/c', amount: 148000, taxableAmount: 125424, taxAmount: 22576, gstType: 'Intra-State', date: '2025-05-12', status: 'Posted', narration: 'Sale of Induction Motors 8 Nos', itemName: 'Induction Motor 5HP', qty: 8 },
      { id: 'v-7', type: 'Purchase Invoice', voucherNo: 'PI-2025-042', party: 'Gujarat Hardware Mart', contraAccount: 'GST Purchase A/c', amount: 112000, taxableAmount: 94915, taxAmount: 17085, gstType: 'Intra-State', date: '2025-05-10', status: 'Posted', narration: 'Purchase of LED Fixtures & Bearings', itemName: 'LED High Bay Fixture 150W', qty: 35 },
      { id: 'v-8', type: 'Sales Invoice', voucherNo: 'SI-2025-053', party: 'Mahesh & Co.', contraAccount: 'GST Sales A/c', amount: 96000, taxableAmount: 81356, taxAmount: 14644, gstType: 'Intra-State', date: '2025-05-06', status: 'Posted', narration: 'Sale of 30 LED High Bay Fixtures', itemName: 'LED High Bay Fixture 150W', qty: 30 },
      { id: 'v-9', type: 'Purchase Invoice', voucherNo: 'PI-2025-041', party: 'Star Suppliers', contraAccount: 'GST Purchase A/c', amount: 84000, taxableAmount: 71186, taxAmount: 12814, gstType: 'Intra-State', date: '2025-05-03', status: 'Posted', narration: 'Purchase of SKF Bearing Sets', itemName: 'SKF Heavy Duty Bearing Set', qty: 35 },
      { id: 'v-10', type: 'Contra', voucherNo: 'CN-2025-014', party: 'Cash-in-Hand', contraAccount: 'HDFC Bank Current A/c', amount: 15000, taxableAmount: 15000, taxAmount: 0, date: '2025-05-09', status: 'Posted', narration: 'Cash withdrawn from HDFC Bank for petty expenses', referenceNo: 'ATM-88412' },
    ],
    misSeries: [
      { label: '01 Apr', sales: 18500, purchases: 8500, expenses: 4200 },
      { label: '05 Apr', sales: 21000, purchases: 11000, expenses: 3800 },
      { label: '08 Apr', sales: 28000, purchases: 9500, expenses: 4900 },
      { label: '11 Apr', sales: 27500, purchases: 13500, expenses: 5100 },
      { label: '14 Apr', sales: 34500, purchases: 14000, expenses: 4400 },
      { label: '17 Apr', sales: 31500, purchases: 14800, expenses: 6200 },
      { label: '20 Apr', sales: 26500, purchases: 12000, expenses: 3900 },
      { label: '23 Apr', sales: 33000, purchases: 16500, expenses: 5500 },
      { label: '26 Apr', sales: 38500, purchases: 19000, expenses: 6100 },
      { label: '29 Apr', sales: 44000, purchases: 23000, expenses: 7200 },
      { label: '02 May', sales: 44800, purchases: 21500, expenses: 5800 },
      { label: '05 May', sales: 39500, purchases: 25500, expenses: 6400 },
      { label: '08 May', sales: 44000, purchases: 21000, expenses: 5200 },
      { label: '11 May', sales: 39500, purchases: 23000, expenses: 6000 },
      { label: '14 May', sales: 33500, purchases: 19500, expenses: 5400 },
      { label: '17 May', sales: 31800, purchases: 17000, expenses: 4800 },
    ],
    kpiBaseline: {
      salesMonthBase: 2196000,
      purchasesMonthBase: 1611500,
      salesRangeBase: 12196000,
      purchasesRangeBase: 9011500,
      totalStudentsBase: 1240,
    },
    bankStatements: [
      { id: 'bs-1', date: '2025-05-16', bankAccount: 'HDFC Bank Current A/c', particulars: 'NEFT CR - MAHESH & CO.', refNo: 'HDFCN5202505161', debit: 0, credit: 25000, matchedVoucher: 'RC-2025-072', reconciled: true },
      { id: 'bs-2', date: '2025-05-16', bankAccount: 'HDFC Bank Current A/c', particulars: 'RTGS DR - STAR SUPPLIERS', refNo: 'HDFCR5202505168', debit: 18750, credit: 0, matchedVoucher: 'PY-2025-066', reconciled: true },
      { id: 'bs-3', date: '2025-05-17', bankAccount: 'HDFC Bank Current A/c', particulars: 'IMPS CR - SHREE ENTERPRISES', refNo: 'IMPS99281726', debit: 0, credit: 45000, matchedVoucher: 'SI-2025-055', reconciled: false },
      { id: 'bs-4', date: '2025-05-17', bankAccount: 'HDFC Bank Current A/c', particulars: 'BANK CHARGES & SMS ALERT', refNo: 'CHG-MAY-01', debit: 450, credit: 0, matchedVoucher: '', reconciled: false },
      { id: 'bs-5', date: '2025-05-15', bankAccount: 'HDFC Bank Current A/c', particulars: 'SALARY TRANSFER BATCH MAY', refNo: 'SAL-20250515', debit: 75000, credit: 0, matchedVoucher: 'JE-2025-031', reconciled: true },
    ],
    gstFilings: [
      { id: 'gst-1', returnType: 'GSTR-1', period: 'April 2025', dueDate: '2025-05-11', status: 'Filed', arn: 'AA2405251190842', filedOn: '2025-05-10', taxableValue: 9600000, taxAmount: 1728000 },
      { id: 'gst-2', returnType: 'GSTR-3B', period: 'April 2025', dueDate: '2025-05-20', status: 'Filed', arn: 'AA2405252091145', filedOn: '2025-05-16', taxableValue: 9600000, taxAmount: 420000 },
      { id: 'gst-3', returnType: 'GSTR-1', period: 'May 2025', dueDate: '2025-06-11', status: 'Ready to File', arn: '', filedOn: '', taxableValue: 0, taxAmount: 0 },
      { id: 'gst-4', returnType: 'GSTR-3B', period: 'May 2025', dueDate: '2025-06-20', status: 'Draft', arn: '', filedOn: '', taxableValue: 0, taxAmount: 0 },
      { id: 'gst-5', returnType: 'ITR-3 / Audit Prep', period: 'AY 2025-26', dueDate: '2025-10-31', status: 'In Progress', arn: '', filedOn: '', taxableValue: 3245000, taxAmount: 649000 },
    ],
    liveClasses: [
      { id: 'lc-1', title: 'Practical Tally to ERP', courseId: 'crs-1', platform: 'Live on Zoom', date: '19 May', time: '10:00 AM', dayBadge: '19', color: 'slate', meetingId: '894 2310 4412', passcode: 'ERP2025', zoomUrl: 'https://zoom.us/j/89423104412', instructor: 'Prof. R. K. Shah', batch: 'Morning Batch A', status: 'Upcoming', attendanceRollNos: ['LP-2025-101', 'LP-2025-102'] },
      { id: 'lc-2', title: 'Sales & Purchase Cycle', courseId: 'crs-2', platform: 'Live on Zoom', date: '20 May', time: '11:00 AM', dayBadge: '20', color: 'sky', meetingId: '894 5519 7720', passcode: 'CYCLE25', zoomUrl: 'https://zoom.us/j/89455197720', instructor: 'Prof. R. K. Shah', batch: 'Online Zoom Batch', status: 'Upcoming', attendanceRollNos: ['LP-2025-105', 'LP-2025-106'] },
      { id: 'lc-3', title: 'Bank Reconciliation', courseId: 'crs-3', platform: 'Live on Zoom', date: '21 May', time: '04:00 PM', dayBadge: '21', color: 'indigo', meetingId: '894 8812 3309', passcode: 'BANK25', zoomUrl: 'https://zoom.us/j/89488123309', instructor: 'CA Meera Patel', batch: 'Evening Batch B', status: 'Upcoming', attendanceRollNos: ['LP-2025-103', 'LP-2025-104'] },
      { id: 'lc-4', title: 'GST Practical Filing', courseId: 'crs-4', platform: 'Live on Zoom', date: '22 May', time: '02:00 PM', dayBadge: '22', color: 'amber', meetingId: '894 9901 6621', passcode: 'GST2025', zoomUrl: 'https://zoom.us/j/89499016621', recordingUrl: 'https://zoom.us/rec/share/sample-gst-demo', instructor: 'CA Meera Patel', batch: 'All Batches', status: 'Completed', attendanceRollNos: ['LP-2025-101', 'LP-2025-102', 'LP-2025-104', 'LP-2025-106'] },
    ],
    studyMaterials: [
      {
        id: 'sm-1',
        title: 'Company Setup in ERP',
        type: 'PDF Document',
        size: '2.4 MB',
        module: 'Master Data',
        uploadedAt: '2025-05-01',
        summary: 'Step-by-step practical workbook covering Company creation, Financial Year setup, GSTIN configuration, Chart of Accounts, and opening balance verification without Tally.',
        sampleDocTitle: 'Sample Document: Company Incorporation & GST Certificate',
        sampleFields: [
          ['Legal Name', 'Shree Ganesh Trading Co.'],
          ['GSTIN', '24AABCS1429B1Z5'],
          ['Financial Year', '01-Apr-2025 to 31-Mar-2026'],
          ['Books Beginning From', '01-Apr-2025'],
        ],
      },
      {
        id: 'sm-2',
        title: 'Purchase Process Practical',
        type: 'PDF Document',
        size: '3.1 MB',
        module: 'Purchases',
        uploadedAt: '2025-05-04',
        summary: 'Real-world Purchase Order, GRN / Inward Entry, Vendor Tax Invoice verification (HSN, CGST/SGST/IGST), and Input Tax Credit (ITC) eligibility checklist.',
        sampleDocTitle: 'Sample Vendor Bill: Om Traders (PI-2025-043)',
        sampleFields: [
          ['Supplier', 'Om Traders (24AAACO3341L1Z9)'],
          ['PO Reference', 'PO-2025-029'],
          ['Item', 'PVC Conduit Pipe 25mm (26 Bdl @ ₹1,250)'],
          ['Total Invoice Value', '₹ 32,500 (Incl. GST)'],
        ],
      },
      {
        id: 'sm-3',
        title: 'Sales Process Practical',
        type: 'PDF Document',
        size: '2.8 MB',
        module: 'Sales',
        uploadedAt: '2025-05-07',
        summary: 'Complete Order-to-Cash practical guide: Sales Order booking, Dispatch Order, Delivery Challan generation, E-Way Bill fields, and GST Tax Invoice posting.',
        sampleDocTitle: 'Sample Delivery Challan & Tax Invoice: Shree Enterprises',
        sampleFields: [
          ['Customer', 'Shree Enterprises (24AAECS2911P1Z8)'],
          ['Challan / Dispatch', 'DC-2025-088 / DSP-2025-041'],
          ['Vehicle No.', 'GJ-01-AB-4512'],
          ['Invoice Value', '₹ 45,000 (SI-2025-055)'],
        ],
      },
      {
        id: 'sm-4',
        title: 'Bank Reconciliation Practical',
        type: 'PDF Document',
        size: '2.2 MB',
        module: 'Banking',
        uploadedAt: '2025-05-10',
        summary: 'How to read real HDFC/SBI bank statements, identify NEFT/RTGS references, match unpresented cheques, record bank charges, and finalize BRS.',
        sampleDocTitle: 'Sample Bank Statement Extract: HDFC Bank May 2025',
        sampleFields: [
          ['Account', 'HDFC Bank Current A/c'],
          ['Book Balance', '₹ 12,75,300'],
          ['Unreconciled Deposits', '₹ 45,000 (Shree Enterprises)'],
          ['Unrecorded Bank Charges', '₹ 450'],
        ],
      },
      {
        id: 'sm-5',
        title: 'GST Return Filing Practical',
        type: 'PDF Document',
        size: '3.6 MB',
        module: 'e-Filing',
        uploadedAt: '2025-05-14',
        summary: 'Practical filing guide for GSTR-1 (B2B/B2C summary), GSTR-2B ITC matching, GSTR-3B tax offset (CGST/SGST/IGST), and Income Tax Computation.',
        sampleDocTitle: 'Sample GSTR-3B Summary Worksheet',
        sampleFields: [
          ['Return Period', 'May 2025'],
          ['Outward Taxable Supplies', 'From Posted Sales Invoices'],
          ['Eligible ITC', 'From Posted Purchase Bills'],
          ['Filing Status', 'Auto-computed in e-Filing Module'],
        ],
      },
    ],
    sampleDocuments: [
      {
        id: 'sdoc-1',
        title: 'Real Vendor Tax Invoice — Om Traders',
        category: 'Purchase Bill',
        docNumber: 'OM/25-26/812',
        docDate: '2025-05-17',
        partyName: 'Om Traders',
        amount: 32500,
        instructions: 'Switch to Training Sandbox and record this Vendor Purchase Bill against PO-2025-029 with 18% GST (CGST 9% + SGST 9%).',
        uploadedBy: 'Prof. R. K. Shah',
        uploadedAt: '2025-05-17',
        fields: [
          ['Supplier GSTIN', '24AAACO3341L1Z9'],
          ['Item & HSN', 'PVC Conduit Pipe 25mm (HSN 3917)'],
          ['Quantity & Rate', '26 Bundles @ ₹ 1,059.32 + 18% GST'],
          ['Invoice Total', '₹ 32,500'],
        ],
      },
      {
        id: 'sdoc-2',
        title: 'Customer Dispatch & Delivery Challan — Patel Dist.',
        category: 'Delivery Challan',
        docNumber: 'DC-2025-089',
        docDate: '2025-05-17',
        partyName: 'Patel Distributors',
        amount: 75000,
        instructions: 'Verify vehicle number GJ-05-XY-7821 and convert Delivery Challan DC-2025-089 into a GST Sales Invoice.',
        uploadedBy: 'CA Meera Patel',
        uploadedAt: '2025-05-17',
        fields: [
          ['Customer GSTIN', '24AAACP1029M1Z4'],
          ['Vehicle / LR No.', 'GJ-05-XY-7821 / DSP-2025-042'],
          ['Item', '3-Phase Distribution Panel (6 Pcs)'],
          ['Total Taxable + GST', '₹ 75,000'],
        ],
      },
      {
        id: 'sdoc-3',
        title: 'HDFC Bank May Statement Extract (BRS Exercise)',
        category: 'Bank Statement',
        docNumber: 'HDFC-STMT-MAY25',
        docDate: '2025-05-17',
        partyName: 'HDFC Bank Current A/c',
        amount: 45450,
        instructions: 'Reconcile IMPS ₹ 45,000 from Shree Enterprises and pass a Payment/Journal entry for ₹ 450 Bank Charges.',
        uploadedBy: 'CA Meera Patel',
        uploadedAt: '2025-05-16',
        fields: [
          ['Bank Account', 'HDFC Bank Current A/c (****4912)'],
          ['Unmatched Credit', '₹ 45,000 (IMPS99281726)'],
          ['Bank Charges Debit', '₹ 450 (CHG-MAY-01)'],
          ['Expected BRS Status', 'Zero Unreconciled Difference'],
        ],
      },
    ],
    videoLectures: [
      { id: 'vid-1', title: 'Company Creation in ERP', duration: '45:12', module: 'Master Data', recordedDate: '10 May 2025', instructor: 'Prof. R. K. Shah', watched: true, gradient: 'from-blue-600 to-indigo-700', chapters: ['00:00 Intro & Tally vs Cloud ERP', '12:15 Creating Company & GSTIN', '28:40 Setting Up Ledgers & Opening Balances'] },
      { id: 'vid-2', title: 'Sales Invoice Practical', duration: '38:45', module: 'Sales', recordedDate: '12 May 2025', instructor: 'Prof. R. K. Shah', watched: true, gradient: 'from-emerald-600 to-teal-700', chapters: ['00:00 Reading Customer Purchase Order', '14:20 Delivery Challan & Dispatch', '25:10 Tax Invoice & Stock Reduction'] },
      { id: 'vid-3', title: 'Purchase Invoice Practical', duration: '42:18', module: 'Purchases', recordedDate: '14 May 2025', instructor: 'Prof. R. K. Shah', watched: false, gradient: 'from-violet-600 to-purple-700', chapters: ['00:00 Verifying Real Vendor Bills', '16:30 PO to Purchase Bill Conversion', '31:00 Checking Input GST Credit'] },
      { id: 'vid-4', title: 'Bank Reconciliation Practical', duration: '36:50', module: 'Banking', recordedDate: '15 May 2025', instructor: 'CA Meera Patel', watched: false, gradient: 'from-cyan-600 to-blue-700', chapters: ['00:00 Importing Bank Statement', '15:00 Matching NEFT/RTGS Entries', '28:15 Passing Bank Charges Journal'] },
      { id: 'vid-5', title: 'GST Filing Practical', duration: '41:30', module: 'e-Filing', recordedDate: '16 May 2025', instructor: 'CA Meera Patel', watched: false, gradient: 'from-amber-600 to-orange-700', chapters: ['00:00 B2B Invoice Validation', '18:20 GSTR-1 Summary Export', '29:45 GSTR-3B Set-Off & Filing'] },
    ],
    courses: [
      {
        id: 'crs-1',
        title: 'Complete Practical Accounting (Tally to Cloud ERP)',
        level: 'Beginner to Pro',
        duration: '12 Weeks',
        lessons: 4,
        progress: 75,
        enrolled: 642,
        instructor: 'Prof. R. K. Shah',
        description: 'Replace offline Tally workflows with cloud-ready Master Data, Vouchers, and Final Accounts.',
        chapters: [
          {
            id: 'ch-1',
            title: 'Chapter 1: Company Setup & Chart of Accounts',
            lessons: [
              { id: 'ls-1', title: 'Creating Trading Company & GSTIN Setup', topic: 'Master Data', duration: '25 mins', completed: true, erpTargetTab: 'master-data' },
              { id: 'ls-2', title: 'Configuring Debtors, Creditors & Bank Ledgers', topic: 'Ledgers', duration: '30 mins', completed: true, erpTargetTab: 'master-data' },
            ],
          },
          {
            id: 'ch-2',
            title: 'Chapter 2: Real-Document Purchase & Sales Entries',
            lessons: [
              { id: 'ls-3', title: 'Recording Vendor Tax Invoice (Om Traders)', topic: 'Purchases', duration: '35 mins', completed: true, erpTargetTab: 'purchases', sampleDocId: 'sdoc-1' },
              { id: 'ls-4', title: 'Passing Contra, Payment & Receipt Vouchers', topic: 'Accounting', duration: '30 mins', completed: false, erpTargetTab: 'accounting' },
            ],
          },
        ],
      },
      {
        id: 'crs-2',
        title: 'Real-Document Sales, Purchase & Inventory Cycle',
        level: 'Intermediate',
        duration: '6 Weeks',
        lessons: 3,
        progress: 67,
        enrolled: 418,
        instructor: 'Prof. R. K. Shah',
        description: 'Order-to-Cash & Procure-to-Pay cycles using real delivery challans and stock valuation.',
        chapters: [
          {
            id: 'ch-3',
            title: 'Chapter 1: Sales Order to Delivery Challan',
            lessons: [
              { id: 'ls-5', title: 'Booking Sales Orders & Dispatch Challans', topic: 'Sales Cycle', duration: '28 mins', completed: true, erpTargetTab: 'sales', sampleDocId: 'sdoc-2' },
              { id: 'ls-6', title: 'Converting Challans to GST Tax Invoices', topic: 'Invoicing', duration: '32 mins', completed: true, erpTargetTab: 'sales' },
            ],
          },
          {
            id: 'ch-4',
            title: 'Chapter 2: Stock Valuation & Purchase Returns',
            lessons: [
              { id: 'ls-7', title: 'Tracking Stock Inward/Outward & Debit Notes', topic: 'Inventory', duration: '30 mins', completed: false, erpTargetTab: 'inventory' },
            ],
          },
        ],
      },
      {
        id: 'crs-3',
        title: 'Bank Reconciliation & Finalization of Accounts',
        level: 'Intermediate',
        duration: '4 Weeks',
        lessons: 2,
        progress: 50,
        enrolled: 390,
        instructor: 'CA Meera Patel',
        description: 'Reconcile real HDFC bank statements and finalize Trial Balance, P&L, and Balance Sheet.',
        chapters: [
          {
            id: 'ch-5',
            title: 'Chapter 1: BRS & Financial Finalization',
            lessons: [
              { id: 'ls-8', title: 'Matching NEFT/RTGS Statements in Banking BRS', topic: 'Banking', duration: '40 mins', completed: true, erpTargetTab: 'banking', sampleDocId: 'sdoc-3' },
              { id: 'ls-9', title: 'Trial Balance, P&L and Balance Sheet Verification', topic: 'Reports', duration: '45 mins', completed: false, erpTargetTab: 'reports' },
            ],
          },
        ],
      },
      {
        id: 'crs-4',
        title: 'Practical GST & Income Tax e-Filing Workshop',
        level: 'Advanced',
        duration: '5 Weeks',
        lessons: 2,
        progress: 50,
        enrolled: 512,
        instructor: 'CA Meera Patel',
        description: 'Prepare GSTR-1, GSTR-2B ITC matching, and GSTR-3B tax payable summaries.',
        chapters: [
          {
            id: 'ch-6',
            title: 'Chapter 1: GSTR-1 & GSTR-3B Practical Lab',
            lessons: [
              { id: 'ls-10', title: 'Validating Output Tax vs Eligible ITC', topic: 'GST Lab', duration: '35 mins', completed: true, erpTargetTab: 'e-filing' },
              { id: 'ls-11', title: 'Preparing Practice GSTR-3B Set-Off Worksheet', topic: 'E-Filing', duration: '40 mins', completed: false, erpTargetTab: 'e-filing' },
            ],
          },
        ],
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'Enter Real Purchase Bills (Om Traders & Star Suppliers)',
        courseId: 'crs-1',
        module: 'Purchases',
        erpTargetTab: 'purchases',
        sampleDocId: 'sdoc-1',
        instructions: 'Open Sample Document OM/25-26/812, record the Purchase Bill in Training Sandbox, and verify 18% ITC.',
        dueDate: '20 May 2025',
        maxMarks: 50,
        submittedCount: 142,
        status: 'Active',
        mySubmission: 'Submitted',
        submissionNote: 'Posted PI-2025-043 & verified 18% ITC',
        score: 46,
        feedback: 'Accurate GST split and HSN entry. Well done!',
        submissions: [
          { id: 'sub-1', studentName: 'Aarav Mehta', rollNo: 'LP-2025-101', submittedAt: '16 May 2025', voucherRef: 'PI-2025-043', notes: 'Posted PI-2025-043 & verified 18% ITC', marks: 46, feedback: 'Accurate GST split and HSN entry. Well done!', status: 'Graded' },
          { id: 'sub-2', studentName: 'Priya Desai', rollNo: 'LP-2025-102', submittedAt: '17 May 2025', voucherRef: 'PI-2025-044', notes: 'Entered Om Traders bill in Sandbox', marks: null, feedback: '', status: 'Submitted' },
        ],
      },
      {
        id: 'asg-2',
        title: 'Generate Delivery Challan & Convert to Sales Invoice',
        courseId: 'crs-2',
        module: 'Sales',
        erpTargetTab: 'sales',
        sampleDocId: 'sdoc-2',
        instructions: 'Convert DC-2025-089 (Patel Distributors) into a Sales Invoice and check Stock Outward.',
        dueDate: '22 May 2025',
        maxMarks: 50,
        submittedCount: 118,
        status: 'Active',
        mySubmission: 'Pending',
        score: null,
        submissions: [],
      },
      {
        id: 'asg-3',
        title: 'Reconcile HDFC May 2025 Bank Statement & Post Charges',
        courseId: 'crs-3',
        module: 'Banking',
        erpTargetTab: 'banking',
        sampleDocId: 'sdoc-3',
        instructions: 'Match IMPS ₹ 45,000 from Shree Enterprises and record ₹ 450 Bank Charges.',
        dueDate: '24 May 2025',
        maxMarks: 40,
        submittedCount: 95,
        status: 'Active',
        mySubmission: 'Pending',
        score: null,
        submissions: [],
      },
      {
        id: 'asg-4',
        title: 'Prepare May 2025 GSTR-3B Liability vs ITC Worksheet',
        courseId: 'crs-4',
        module: 'e-Filing',
        erpTargetTab: 'e-filing',
        instructions: 'Verify Net GST Payable in E-Filing module and export GST register Excel.',
        dueDate: '26 May 2025',
        maxMarks: 60,
        submittedCount: 64,
        status: 'Active',
        mySubmission: 'Pending',
        score: null,
        submissions: [],
      },
    ],
    exams: [
      {
        id: 'exm-1',
        title: 'Practical Accounting & Voucher Entry Assessment',
        courseId: 'crs-1',
        durationMins: 30,
        totalMarks: 20,
        passingMarks: 10,
        status: 'Available',
        lastScore: 18,
        questions: [
          { q: 'Which document is issued first when goods leave the warehouse before billing?', options: ['Purchase Order', 'Delivery Challan', 'Journal Voucher', 'Receipt Note'], answer: 1 },
          { q: 'Input Tax Credit (ITC) is recorded from which voucher type?', options: ['Sales Invoice', 'Purchase Invoice', 'Payment Voucher', 'Contra Entry'], answer: 1 },
          { q: 'Bank Charges shown in Bank Statement but missing in Books require which entry?', options: ['Payment / Journal Entry', 'Sales Order', 'Delivery Challan', 'Stock Transfer'], answer: 0 },
          { q: 'GSTR-1 primarily reports which transactions?', options: ['Outward Supplies (Sales)', 'Bank Reconciliation', 'Salary Provision', 'Fixed Asset Depreciation'], answer: 0 },
        ],
        attempts: [
          { id: 'att-1', studentName: 'Aarav Mehta', rollNo: 'LP-2025-101', date: '15 May 2025', score: 18, totalMarks: 20, percentage: 90, passed: true },
        ],
      },
      {
        id: 'exm-2',
        title: 'GST & Bank Reconciliation Practical Test',
        courseId: 'crs-4',
        durationMins: 25,
        totalMarks: 15,
        passingMarks: 8,
        status: 'Available',
        lastScore: null,
        questions: [
          { q: 'If Output GST is ₹ 36,000 and Eligible ITC is ₹ 24,000, what is Net GST Payable?', options: ['₹ 60,000', '₹ 12,000', '₹ 24,000', '₹ 36,000'], answer: 1 },
          { q: 'A customer pays via NEFT against a Sales Invoice. Which voucher is recorded?', options: ['Payment', 'Receipt', 'Purchase Order', 'Debit Note'], answer: 1 },
          { q: 'Gross Profit Margin formula is:', options: ['(Gross Profit / Total Sales) × 100', '(Purchases / Sales) × 100', '(Bank Balance / Sales) × 100', '(Tax / Profit) × 100'], answer: 0 },
        ],
        attempts: [],
      },
    ],
    students: [
      { id: 'stu-1', rollNo: 'LP-2025-101', name: 'Aarav Mehta', email: 'aarav.mehta@student.in', batch: 'Morning Batch A', course: 'Complete Practical Accounting', enrolledCourseIds: ['crs-1', 'crs-2', 'crs-3', 'crs-4'], progress: 88, score: '92%', status: 'Active' },
      { id: 'stu-2', rollNo: 'LP-2025-102', name: 'Priya Desai', email: 'priya.desai@student.in', batch: 'Morning Batch A', course: 'Complete Practical Accounting', enrolledCourseIds: ['crs-1', 'crs-2', 'crs-4'], progress: 94, score: '96%', status: 'Active' },
      { id: 'stu-3', rollNo: 'LP-2025-103', name: 'Karan Joshi', email: 'karan.joshi@student.in', batch: 'Evening Batch B', course: 'GST & e-Filing Workshop', enrolledCourseIds: ['crs-3', 'crs-4'], progress: 72, score: '81%', status: 'Active' },
      { id: 'stu-4', rollNo: 'LP-2025-104', name: 'Sneha Patel', email: 'sneha.patel@student.in', batch: 'Evening Batch B', course: 'Sales & Purchase Cycle', enrolledCourseIds: ['crs-1', 'crs-2'], progress: 80, score: '85%', status: 'Active' },
      { id: 'stu-5', rollNo: 'LP-2025-105', name: 'Rohan Trivedi', email: 'rohan.trivedi@student.in', batch: 'Online Zoom Batch', course: 'Complete Practical Accounting', enrolledCourseIds: ['crs-1', 'crs-2'], progress: 64, score: '77%', status: 'Active' },
      { id: 'stu-6', rollNo: 'LP-2025-106', name: 'Nidhi Parmar', email: 'nidhi.parmar@student.in', batch: 'Online Zoom Batch', course: 'Bank Reconciliation & Finalization', enrolledCourseIds: ['crs-1', 'crs-3'], progress: 100, score: '95%', status: 'Completed' },
      { id: 'stu-7', rollNo: 'LP-2025-107', name: 'Vikas Chauhan', email: 'vikas.chauhan@student.in', batch: 'Morning Batch A', course: 'GST & e-Filing Workshop', enrolledCourseIds: ['crs-4'], progress: 55, score: '73%', status: 'Active' },
      { id: 'stu-8', rollNo: 'LP-2025-108', name: 'Hetal Gohil', email: 'hetal.gohil@student.in', batch: 'Online Zoom Batch', course: 'Complete Practical Accounting', enrolledCourseIds: ['crs-1', 'crs-2', 'crs-3'], progress: 91, score: '90%', status: 'Active' },
    ],
    certificates: [
      { id: 'cert-1', certNo: 'CERT-LP-2025-0891', studentName: 'Nidhi Parmar', course: 'Bank Reconciliation & Finalization of Accounts', issueDate: '2025-05-12', grade: 'A+ (95%)' },
      { id: 'cert-2', certNo: 'CERT-LP-2025-0892', studentName: 'Priya Desai', course: 'Real-Document Sales, Purchase & Inventory Cycle', issueDate: '2025-05-15', grade: 'A+ (96%)' },
      { id: 'cert-3', certNo: 'CERT-LP-2025-0893', studentName: 'Aarav Mehta', course: 'Sales & Purchase Practical Module', issueDate: '2025-05-16', grade: 'A (92%)' },
    ],
    users: [
      { id: 'usr-1', name: 'Prof. R. K. Shah (Director)', email: 'admin@learnpractice.in', password: 'admin123', role: 'Admin', status: 'Active', lastLogin: 'Today, 09:15 AM' },
      { id: 'usr-3', name: 'Aarav Mehta', email: 'aarav.mehta@student.in', password: 'student123', role: 'Student', status: 'Active', lastLogin: 'Yesterday, 07:30 PM' },
    ],
    permissions: [
      { module: 'Master Data & Company Setup', category: 'ERP', admin: true, teacher: true, student: true },
      { module: 'Sales, Purchases & Inventory', category: 'ERP', admin: true, teacher: true, student: true },
      { module: 'Banking & Reconciliation', category: 'ERP', admin: true, teacher: true, student: true },
      { module: 'MIS & Financial Reports', category: 'ERP', admin: true, teacher: true, student: false },
      { module: 'GST / IT e-Filing Simulator', category: 'ERP', admin: true, teacher: true, student: true },
      { module: 'Courses, PDFs & Video Lectures', category: 'LMS', admin: true, teacher: true, student: true },
      { module: 'Live Zoom Class Hosting', category: 'LMS', admin: true, teacher: true, student: false },
      { module: 'Assignment Grading & Exams', category: 'LMS', admin: true, teacher: true, student: false },
      { module: 'Certificate Issuance', category: 'LMS', admin: true, teacher: true, student: false },
      { module: 'Users, Roles & Permissions', category: 'Admin', admin: true, teacher: false, student: false },
      { module: 'Backup & Restore', category: 'Admin', admin: true, teacher: false, student: false },
    ],
    notifications: [
      { id: 'n-1', title: 'New Assignment Submission', desc: 'Priya Desai submitted Purchase Process Practical.', time: '10m ago', unread: true },
      { id: 'n-2', title: 'Bank Statement Synced', desc: '5 HDFC Bank entries imported for reconciliation.', time: '45m ago', unread: true },
      { id: 'n-3', title: 'GSTR-3B Reminder', desc: 'May 2025 GSTR-3B draft ready for review.', time: '2h ago', unread: true },
      { id: 'n-4', title: 'Zoom Class Scheduled', desc: 'Practical Tally to ERP on 19 May, 10:00 AM.', time: '4h ago', unread: true },
      { id: 'n-5', title: 'Backup Completed', desc: 'Snapshot saved successfully at 02:00 AM.', time: '7h ago', unread: true },
    ],
    lastBackupAt: 'Today, 02:00 AM',
  };
}

export function loadStore(mode: EnvironmentMode = 'live'): ErpLmsStore {
  const key = getStorageKey(mode);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seed = getSeedData();
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<ErpLmsStore>;
    const seed = getSeedData();
    const merged: ErpLmsStore = { ...seed, ...parsed };

    // Migrate stale schema fields from older localStorage snapshots
    const rawRole = String(merged.activeRole);
    merged.activeRole = rawRole === 'Student' ? 'Student' : 'Admin';

    merged.activeUserName =
      merged.activeRole === 'Student'
        ? merged.activeUserName || 'Aarav Mehta'
        : 'Prof. R. K. Shah (Director)';
    merged.activeUserEmail = merged.activeUserEmail || 'admin@learnpractice.in';

    merged.courses = (merged.courses || seed.courses).map((c, idx) => ({
      ...c,
      chapters: Array.isArray(c.chapters) ? c.chapters : seed.courses[idx]?.chapters || [],
    }));

    merged.students = (merged.students || seed.students).map((s, idx) => ({
      ...s,
      enrolledCourseIds: Array.isArray(s.enrolledCourseIds)
        ? s.enrolledCourseIds
        : seed.students[idx]?.enrolledCourseIds || ['crs-1', 'crs-2'],
    }));

    merged.liveClasses = (merged.liveClasses || seed.liveClasses).map((lc) => ({
      ...lc,
      status: lc.status || 'Upcoming',
      attendanceRollNos: Array.isArray(lc.attendanceRollNos) ? lc.attendanceRollNos : [],
    }));

    merged.assignments = (merged.assignments || seed.assignments).map((a) => ({
      ...a,
      submissions: Array.isArray(a.submissions) ? a.submissions : [],
    }));

    merged.exams = (merged.exams || seed.exams).map((ex) => ({
      ...ex,
      passingMarks: ex.passingMarks ?? Math.ceil((ex.totalMarks || 10) / 2),
      attempts: Array.isArray(ex.attempts) ? ex.attempts : [],
    }));

    merged.users = (merged.users || seed.users)
      .filter((u) => String(u.role) !== 'Teacher' && String(u.role) !== 'Faculty')
      .map((u) => {
        const roleStr = String(u.role) === 'Student' ? 'Student' : 'Admin';
        return {
          ...u,
          role: roleStr as ErpLmsStore['activeRole'],
          password: u.password || `${roleStr.toLowerCase()}123`,
        };
      });

    return merged;
  } catch {
    return getSeedData();
  }
}

export function saveStore(data: ErpLmsStore, mode: EnvironmentMode = 'live'): void {
  try {
    localStorage.setItem(getStorageKey(mode), JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export function resetStore(mode: EnvironmentMode = 'live'): ErpLmsStore {
  const seed = getSeedData();
  saveStore(seed, mode);
  return seed;
}

export function getStorageStats(mode: EnvironmentMode = 'live'): { bytes: number; kb: string } {
  try {
    const raw = localStorage.getItem(getStorageKey(mode)) || '';
    const bytes = new Blob([raw]).size;
    return { bytes, kb: (bytes / 1024).toFixed(1) };
  } catch {
    return { bytes: 0, kb: '0.0' };
  }
}

export interface ComputedLedgerBalance {
  ledger: LedgerAccount;
  openingDr: number;
  openingCr: number;
  periodDr: number;
  periodCr: number;
  closingBalance: number;
  closingType: 'Dr' | 'Cr';
}

export function computeLedgerBalances(store: ErpLmsStore): ComputedLedgerBalance[] {
  const map = new Map<
    string,
    { ledger: LedgerAccount; periodDr: number; periodCr: number }
  >();

  for (const l of store.ledgers) {
    map.set(l.name, { ledger: l, periodDr: 0, periodCr: 0 });
  }

  const addDr = (name: string | undefined, amt: number) => {
    if (!name || !amt) return;
    const entry = map.get(name);
    if (entry) entry.periodDr += amt;
  };
  const addCr = (name: string | undefined, amt: number) => {
    if (!name || !amt) return;
    const entry = map.get(name);
    if (entry) entry.periodCr += amt;
  };

  for (const v of store.vouchers) {
    if (v.status !== 'Posted') continue;
    const amt = Number(v.amount || 0);
    const tax = Number(v.taxAmount || 0);
    const taxable = v.taxableAmount !== undefined ? Number(v.taxableAmount) : Math.max(0, amt - tax);

    switch (v.type) {
      case 'Sales Invoice':
        addDr(v.party, amt);
        addCr(v.contraAccount || 'GST Sales A/c', taxable);
        addCr('CGST Output 9%', Math.round(tax / 2));
        addCr('SGST Output 9%', tax - Math.round(tax / 2));
        break;
      case 'Credit Note':
        addCr(v.party, amt);
        addDr(v.contraAccount || 'GST Sales A/c', taxable);
        addDr('CGST Output 9%', Math.round(tax / 2));
        addDr('SGST Output 9%', tax - Math.round(tax / 2));
        break;
      case 'Purchase Invoice':
        addCr(v.party, amt);
        addDr(v.contraAccount || 'GST Purchase A/c', taxable);
        addDr('CGST Output 9%', Math.round(tax / 2));
        addDr('SGST Output 9%', tax - Math.round(tax / 2));
        break;
      case 'Purchase Return':
      case 'Debit Note':
        addDr(v.party, amt);
        addCr(v.contraAccount || 'GST Purchase A/c', taxable);
        addCr('CGST Output 9%', Math.round(tax / 2));
        addCr('SGST Output 9%', tax - Math.round(tax / 2));
        break;
      case 'Receipt':
        addDr(v.contraAccount || v.paymentMode || 'HDFC Bank Current A/c', amt);
        addCr(v.party, amt);
        break;
      case 'Payment':
        addDr(v.party, amt);
        addCr(v.contraAccount || v.paymentMode || 'HDFC Bank Current A/c', amt);
        break;
      case 'Contra':
        addDr(v.party, amt);
        addCr(v.contraAccount || 'HDFC Bank Current A/c', amt);
        break;
      case 'Journal Entry':
        addDr(v.party, amt);
        addCr(v.contraAccount || 'HDFC Bank Current A/c', amt);
        break;
    }
  }

  return Array.from(map.values()).map(({ ledger, periodDr, periodCr }) => {
    const openingDr = ledger.type === 'Dr' ? ledger.openingBalance : 0;
    const openingCr = ledger.type === 'Cr' ? ledger.openingBalance : 0;
    const net = openingDr + periodDr - (openingCr + periodCr);
    return {
      ledger,
      openingDr,
      openingCr,
      periodDr,
      periodCr,
      closingBalance: Math.abs(net),
      closingType: net >= 0 ? 'Dr' : 'Cr',
    };
  });
}

export function computeDashboardMetrics(store: ErpLmsStore): DashboardMetrics {
  const postedVouchers = store.vouchers.filter((v) => v.status === 'Posted');
  const currentSales =
    postedVouchers
      .filter((v) => v.type === 'Sales Invoice')
      .reduce((sum, v) => sum + Number(v.amount || 0), 0) -
    postedVouchers
      .filter((v) => v.type === 'Credit Note')
      .reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const currentPurchases =
    postedVouchers
      .filter((v) => v.type === 'Purchase Invoice')
      .reduce((sum, v) => sum + Number(v.amount || 0), 0) -
    postedVouchers
      .filter((v) => v.type === 'Purchase Return' || v.type === 'Debit Note')
      .reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const currentExpenses = postedVouchers
    .filter((v) => v.type === 'Journal Entry')
    .reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const totalReceipts = postedVouchers
    .filter((v) => v.type === 'Receipt')
    .reduce((sum, v) => sum + Number(v.amount || 0), 0);
  const totalPayments = postedVouchers
    .filter((v) => v.type === 'Payment')
    .reduce((sum, v) => sum + Number(v.amount || 0), 0);

  const bankLedger = store.ledgers.find((l) => l.group === 'Bank Accounts');
  const baseBank = bankLedger ? Number(bankLedger.openingBalance || 0) : 1269050;
  const bankBalance = baseBank + totalReceipts - totalPayments;

  const totalSalesMonth = store.kpiBaseline.salesMonthBase + currentSales;
  const totalPurchasesMonth = store.kpiBaseline.purchasesMonthBase + currentPurchases;
  const totalSalesRange = store.kpiBaseline.salesRangeBase + currentSales;
  const totalPurchasesRange = store.kpiBaseline.purchasesRangeBase + currentPurchases;
  const grossProfit = totalSalesRange - totalPurchasesRange;
  const profitMargin =
    totalSalesRange > 0 ? ((grossProfit / totalSalesRange) * 100).toFixed(2) : '0.00';
  const totalStudents = store.kpiBaseline.totalStudentsBase + store.students.length;

  return {
    currentSales,
    currentPurchases,
    currentExpenses,
    totalSalesMonth,
    totalPurchasesMonth,
    bankBalance,
    totalStudents,
    totalSalesRange,
    totalPurchasesRange,
    grossProfit,
    profitMargin,
  };
}

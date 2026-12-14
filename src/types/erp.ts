export type UserRole = 'Admin' | 'Student';
export type EnvironmentMode = 'live' | 'sandbox';

export type NavTabId =
  | 'dashboard'
  | 'live-classes'
  | 'video-lectures'
  | 'study-materials'
  | 'students'
  | 'notifications'
  | 'profile'
  | 'users-roles'
  | 'settings'
  | 'backup-restore';

export type VoucherType =
  | 'Sales Invoice'
  | 'Purchase Invoice'
  | 'Purchase Return'
  | 'Payment'
  | 'Receipt'
  | 'Contra'
  | 'Journal Entry'
  | 'Debit Note'
  | 'Credit Note';

export type LedgerGroup =
  | 'Sundry Debtors'
  | 'Sundry Creditors'
  | 'Bank Accounts'
  | 'Cash-in-Hand'
  | 'Sales Accounts'
  | 'Purchase Accounts'
  | 'Direct Expenses'
  | 'Indirect Expenses'
  | 'Duties & Taxes'
  | 'Capital Account';

export interface PracticeCompany {
  id: string;
  name: string;
  gstin: string;
  pan: string;
  state: string;
  fy: string;
  address: string;
  email: string;
  phone: string;
}

export interface LedgerAccount {
  id: string;
  name: string;
  group: LedgerGroup;
  gstin: string;
  openingBalance: number;
  type: 'Dr' | 'Cr';
  phone: string;
  email?: string;
  city: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  hsn: string;
  unit: string;
  openingQty: number;
  inQty: number;
  outQty: number;
  rate: number;
  gstRate: number;
  reorderLevel: number;
}

export interface SalesOrder {
  id: string;
  orderNo: string;
  date: string;
  party: string;
  item: string;
  qty: number;
  rate: number;
  amount: number;
  status: 'Approved' | 'Pending Dispatch' | 'Dispatched' | 'Converted to Invoice';
  notes?: string;
}

export interface DeliveryChallan {
  id: string;
  challanNo: string;
  date: string;
  dispatchNo: string;
  party: string;
  vehicleNo: string;
  itemsSummary: string;
  status: 'Dispatched' | 'Invoiced';
  sourceAmount?: number;
  sourceItem?: string;
  sourceQty?: number;
}

export interface PurchaseOrder {
  id: string;
  orderNo: string;
  date: string;
  party: string;
  item: string;
  qty: number;
  rate: number;
  amount: number;
  status: 'Open' | 'Billed';
  notes?: string;
}

export interface VoucherLineItem {
  itemId?: string;
  itemName: string;
  hsn?: string;
  qty: number;
  rate: number;
  gstRate: number;
  taxableAmount: number;
  taxAmount: number;
  total: number;
}

export interface VoucherRecord {
  id: string;
  type: VoucherType;
  voucherNo: string;
  party: string;
  contraAccount?: string;
  amount: number;
  taxableAmount?: number;
  taxAmount: number;
  gstType?: 'Intra-State' | 'Inter-State';
  date: string;
  status: 'Posted' | 'Draft';
  narration: string;
  referenceNo?: string;
  itemName?: string;
  qty?: number;
  items?: VoucherLineItem[];
  paymentMode?: string;
}

export interface MisSeriesPoint {
  label: string;
  sales: number;
  purchases: number;
  expenses?: number;
}

export interface BankStatementLine {
  id: string;
  date: string;
  bankAccount: string;
  particulars: string;
  refNo: string;
  debit: number;
  credit: number;
  matchedVoucher: string;
  reconciled: boolean;
}

export interface GstFilingRecord {
  id: string;
  returnType: string;
  period: string;
  dueDate: string;
  status: 'Filed' | 'Ready to File' | 'Draft' | 'In Progress';
  arn: string;
  filedOn: string;
  taxableValue: number;
  taxAmount: number;
}

export interface LiveClassSession {
  id: string;
  title: string;
  courseId?: string;
  platform: string;
  date: string;
  time: string;
  dayBadge: string;
  color: 'slate' | 'sky' | 'indigo' | 'amber';
  meetingId: string;
  passcode: string;
  zoomUrl: string;
  recordingUrl?: string;
  mediaKey?: string;
  instructor: string;
  batch: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  attendanceRollNos: string[];
}

export interface StudyMaterial {
  id: string;
  title: string;
  courseId?: string;
  type: string;
  size: string;
  module: string;
  uploadedAt: string;
  summary: string;
  fileName?: string;
  mediaKey?: string;
  sampleDocTitle?: string;
  sampleFields?: [string, string][];
}

export type SampleDocumentCategory =
  | 'Purchase Bill'
  | 'Sales Bill'
  | 'Bank Statement'
  | 'Delivery Challan'
  | 'Sales / Purchase Order';

export interface SampleDocumentExercise {
  id: string;
  title: string;
  category: SampleDocumentCategory;
  docNumber: string;
  docDate: string;
  partyName: string;
  amount: number;
  instructions: string;
  uploadedBy: string;
  uploadedAt: string;
  fileName?: string;
  fileDataUrl?: string;
  fileMime?: string;
  fields: [string, string][];
}

export interface VideoLecture {
  id: string;
  title: string;
  courseId?: string;
  duration: string;
  module: string;
  recordedDate: string;
  instructor: string;
  watched: boolean;
  gradient: string;
  chapters: string[];
  videoUrl?: string;
  mediaKey?: string;
  fileName?: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  topic: string;
  duration: string;
  completed: boolean;
  erpTargetTab?: string;
  sampleDocId?: string;
}

export interface CourseChapter {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  id: string;
  title: string;
  level: string;
  duration: string;
  lessons: number;
  progress: number;
  enrolled: number;
  instructor: string;
  description?: string;
  chapters: CourseChapter[];
}

export interface AssignmentSubmission {
  id: string;
  studentName: string;
  rollNo: string;
  submittedAt: string;
  voucherRef: string;
  notes: string;
  marks: number | null;
  feedback: string;
  status: 'Submitted' | 'Graded';
}

export interface AssignmentItem {
  id: string;
  title: string;
  courseId?: string;
  module: string;
  erpTargetTab?: string;
  sampleDocId?: string;
  instructions?: string;
  dueDate: string;
  maxMarks: number;
  submittedCount: number;
  status: 'Active' | 'Closed';
  mySubmission: 'Submitted' | 'Pending';
  submissionNote?: string;
  score: number | null;
  feedback?: string;
  submissions: AssignmentSubmission[];
}

export interface ExamQuestion {
  q: string;
  options: string[];
  answer: number;
}

export interface ExamAttempt {
  id: string;
  studentName: string;
  rollNo: string;
  date: string;
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean;
}

export interface ExamItem {
  id: string;
  title: string;
  courseId?: string;
  durationMins: number;
  totalMarks: number;
  passingMarks: number;
  status: 'Available' | 'Completed';
  lastScore: number | null;
  questions: ExamQuestion[];
  attempts: ExamAttempt[];
}

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  batch: string;
  course: string;
  enrolledCourseIds: string[];
  progress: number;
  score: string;
  status: 'Active' | 'Completed';
}

export interface CertificateRecord {
  id: string;
  certNo: string;
  studentName: string;
  course: string;
  issueDate: string;
  grade: string;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: 'Active' | 'Suspended';
  lastLogin: string;
}

export interface RolePermissionEntry {
  module: string;
  category: 'ERP' | 'LMS' | 'Admin';
  admin: boolean;
  teacher: boolean;
  student: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  category?: 'Class' | 'Material' | 'Assignment' | 'Exam' | 'System';
  time: string;
  unread: boolean;
}

export interface ErpLmsStore {
  activeRole: UserRole;
  isAuthenticated: boolean;
  activeUserName: string;
  activeUserEmail: string;
  activeCompanyId: string;
  instituteName: string;
  experienceYears: number;
  companies: PracticeCompany[];
  ledgers: LedgerAccount[];
  inventory: InventoryItem[];
  salesOrders: SalesOrder[];
  deliveryChallans: DeliveryChallan[];
  purchaseOrders: PurchaseOrder[];
  vouchers: VoucherRecord[];
  misSeries: MisSeriesPoint[];
  kpiBaseline: {
    salesMonthBase: number;
    purchasesMonthBase: number;
    salesRangeBase: number;
    purchasesRangeBase: number;
    totalStudentsBase: number;
  };
  bankStatements: BankStatementLine[];
  gstFilings: GstFilingRecord[];
  liveClasses: LiveClassSession[];
  studyMaterials: StudyMaterial[];
  sampleDocuments: SampleDocumentExercise[];
  videoLectures: VideoLecture[];
  courses: CourseItem[];
  assignments: AssignmentItem[];
  exams: ExamItem[];
  students: StudentRecord[];
  certificates: CertificateRecord[];
  users: PortalUser[];
  permissions: RolePermissionEntry[];
  notifications: NotificationItem[];
  lastBackupAt: string;
}

export interface DashboardMetrics {
  currentSales: number;
  currentPurchases: number;
  currentExpenses: number;
  totalSalesMonth: number;
  totalPurchasesMonth: number;
  bankBalance: number;
  totalStudents: number;
  totalSalesRange: number;
  totalPurchasesRange: number;
  grossProfit: number;
  profitMargin: string;
}

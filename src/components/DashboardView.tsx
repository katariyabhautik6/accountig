import {
  Users,
  Calendar,
  FileText,
  Video,
  Play,
  Receipt,
  Download,
  CheckCircle2,
  HardDrive,
  CloudUpload,
  Code2,
  ArrowRight,
  Circle,
  Square,
  type LucideIcon,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';
import { getStorageStats } from '../store/erpStore';
import type {
  EnvironmentMode,
  ErpLmsStore,
  LiveClassSession,
  NavTabId,
  SampleDocumentExercise,
  StudyMaterial,
  VideoLecture,
} from '../types/erp';

interface QuickActionItem {
  id: string;
  label: string;
  desc: string;
  icon: LucideIcon;
  bg: string;
  color: string;
  nav: NavTabId;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'zoom-meet',
    label: 'Zoom / Meet',
    desc: 'Start live lecture',
    icon: Video,
    bg: 'bg-blue-50',
    color: 'text-blue-600',
    nav: 'live-classes',
  },
  {
    id: 'upload-video',
    label: 'Video Lectures',
    desc: 'Saved recordings',
    icon: Play,
    bg: 'bg-indigo-50',
    color: 'text-indigo-600',
    nav: 'video-lectures',
  },
  {
    id: 'upload-pdf',
    label: 'PDF & Notes',
    desc: 'Add study PDFs',
    icon: FileText,
    bg: 'bg-rose-50',
    color: 'text-rose-600',
    nav: 'study-materials',
  },
  {
    id: 'students',
    label: 'Students',
    desc: 'Enroll & batches',
    icon: Users,
    bg: 'bg-amber-50',
    color: 'text-amber-600',
    nav: 'students',
  },
];

interface DashboardViewProps {
  store: ErpLmsStore;
  envMode?: EnvironmentMode;
  onNavigate: (tab: NavTabId) => void;
  onSelectMaterial: (material: StudyMaterial) => void;
  onSelectSampleDoc: (doc: SampleDocumentExercise) => void;
  onSelectVideo: (video: VideoLecture) => void;
  onJoinZoom: (liveClass: LiveClassSession) => void;
  isRecording: boolean;
  elapsedFormatted: string;
  onStartQuickRecord: () => void;
  onStopQuickRecord: () => void;
}

export default function DashboardView({
  store,
  envMode = 'live',
  onNavigate,
  onSelectMaterial,
  onSelectSampleDoc,
  onSelectVideo,
  onJoinZoom,
  isRecording,
  elapsedFormatted,
  onStartQuickRecord,
  onStopQuickRecord,
}: DashboardViewProps) {
  const storageStats = getStorageStats(envMode);
  const activeStudents = store.students.filter((s) => s.status === 'Active').length;
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const cleanName = (store.activeUserName || 'Admin').replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const hasTitle = /^(prof|dr|ca|mr|ms|mrs)\b/i.test(cleanName);
  const firstName = hasTitle ? cleanName : cleanName.split(' ')[0];
  const todayLabel = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 animate-view">
      {/* Hero greeting */}
      <section className="hero-surface relative overflow-hidden rounded-3xl p-6 text-slate-900 shadow-card ring-1 ring-blue-100 sm:p-8 animate-card">
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-80" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-100">
              <Calendar className="h-3.5 w-3.5" />
              {todayLabel}
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {greeting}, {firstName}!
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Everything you need to run your institute — classes, lectures, notes and students —
              in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('live-classes')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-blue-500 to-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-glow hover:from-blue-600 hover:to-blue-800"
            >
              <Video className="h-4 w-4" /> Start live class
            </button>
            {isRecording ? (
              <button
                type="button"
                onClick={onStopQuickRecord}
                className="inline-flex animate-pulse items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
              >
                <Square className="h-4 w-4 fill-white" /> Stop &amp; save ({elapsedFormatted})
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartQuickRecord}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              >
                <Circle className="h-4 w-4 fill-rose-500 text-rose-500" /> Record lecture
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Row 1: 4 Animated KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div
          className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs card-interactive animate-card"
          style={{ animationDelay: '40ms' }}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-500">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Total Students</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              <AnimatedNumber value={activeStudents} />
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-emerald-600">
              {store.students.length} enrolled overall
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs card-interactive animate-card"
          style={{ animationDelay: '90ms' }}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">PDF Study Materials</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              <AnimatedNumber value={store.studyMaterials.length} />
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Taught notes &amp; PDFs</div>
          </div>
        </div>

        <div
          className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs card-interactive animate-card"
          style={{ animationDelay: '140ms' }}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Receipt className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Sample Documents</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              <AnimatedNumber value={store.sampleDocuments.length} />
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Reference bills &amp; files</div>
          </div>
        </div>

        <div
          className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs card-interactive animate-card"
          style={{ animationDelay: '190ms' }}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Video className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Video Lectures</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              <AnimatedNumber value={store.videoLectures.length} />
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Uploaded lectures</div>
          </div>
        </div>
      </div>

      {/* Row 2: Quick Actions + Taught PDFs & Sample Documents */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div
          className="xl:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-5 animate-card"
          style={{ animationDelay: '220ms' }}
        >
          <div>
            <h2 className="text-sm font-bold text-slate-800 mb-3.5">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => onNavigate(action.nav)}
                    className="group flex flex-col items-start rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 text-left card-interactive hover:border-blue-200 hover:bg-white"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.bg} ${action.color} transition-transform duration-200 group-hover:scale-110`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-2.5 text-xs font-bold text-slate-800">{action.label}</div>
                    <div className="text-[11px] text-slate-400">{action.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">Zoom &amp; Live Meetings</h2>
              <button
                type="button"
                onClick={() => onNavigate('live-classes')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Start / Schedule
              </button>
            </div>
            <div className="space-y-2">
              {store.liveClasses.slice(0, 2).map((cls) => (
                <div
                  key={cls.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-xs card-interactive"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-semibold text-slate-800">{cls.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {cls.date} • {cls.time}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJoinZoom(cls)}
                    className="shrink-0 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">Recorded Video Lectures</h2>
              <button
                type="button"
                onClick={() => onNavigate('video-lectures')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Upload / Manage
              </button>
            </div>
            <div className="space-y-2">
              {store.videoLectures.slice(0, 3).map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => onSelectVideo(vid)}
                  className="group flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-left text-xs card-interactive hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-transform group-hover:scale-105">
                      <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-800">{vid.title}</div>
                      <div className="text-[11px] text-slate-400">
                        {vid.module} • {vid.duration}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">Sample Documents</h2>
              <button
                type="button"
                onClick={() => onNavigate('study-materials')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-2">
              {store.sampleDocuments.slice(0, 2).map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectSampleDoc(doc)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 text-left text-xs card-interactive hover:border-blue-200 hover:bg-white"
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-semibold text-slate-800">{doc.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {doc.category} • {doc.partyName}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className="xl:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-5 animate-card"
          style={{ animationDelay: '270ms' }}
        >
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm font-bold text-slate-800">Study Materials &amp; Taught Notes</h2>
              <button
                type="button"
                onClick={() => onNavigate('study-materials')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Add / View All
              </button>
            </div>

            <div className="space-y-2.5">
              {store.studyMaterials.slice(0, 4).map((mat) => (
                <div
                  key={mat.id}
                  onClick={() => onSelectMaterial(mat)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/40 p-3 card-interactive hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[10px] font-bold text-rose-600 border border-rose-100">
                      PDF
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-800">
                        {mat.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {mat.module} • {mat.type}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500">
                    <span className="text-[11px] font-medium">{mat.size}</span>
                    <Download className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">Recent Students</h2>
              <button
                type="button"
                onClick={() => onNavigate('students')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 pr-3">Roll No</th>
                    <th className="py-2 px-2">Student Name</th>
                    <th className="py-2 px-2">Batch</th>
                    <th className="py-2 pl-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {store.students.slice(0, 4).map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500">{s.rollNo}</td>
                      <td className="py-2.5 px-2 font-semibold text-slate-800">{s.name}</td>
                      <td className="py-2.5 px-2 text-slate-500">{s.batch}</td>
                      <td className="py-2.5 pl-2 text-right">
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: System Overview */}
      <div
        className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs animate-card"
        style={{ animationDelay: '320ms' }}
      >
        <h2 className="text-sm font-bold text-slate-800 mb-3.5">System Overview</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Storage</div>
              <div className="text-xs font-semibold text-slate-800">Healthy</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <HardDrive className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Local Data</div>
              <div className="text-xs font-semibold text-slate-800">{storageStats.kb} KB</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Students</div>
              <div className="text-xs font-semibold text-slate-800">{activeStudents} Active</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CloudUpload className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Backup</div>
              <div className="text-xs font-semibold text-slate-800">{store.lastBackupAt}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 col-span-2 sm:col-span-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Version</div>
              <div className="text-xs font-semibold text-slate-800">v2.5.1</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

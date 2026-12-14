import {
  FileText,
  Receipt,
  Video,
  Play,
  ArrowRight,
} from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';
import { formatINR } from '../store/erpStore';
import type {
  ErpLmsStore,
  LiveClassSession,
  NavTabId,
  SampleDocumentExercise,
  StudyMaterial,
  VideoLecture,
} from '../types/erp';

interface StudentDashboardProps {
  store: ErpLmsStore;
  onNavigate: (tab: NavTabId) => void;
  onSelectMaterial: (material: StudyMaterial) => void;
  onSelectSampleDoc: (doc: SampleDocumentExercise) => void;
  onSelectVideo: (video: VideoLecture) => void;
  onJoinZoom: (liveClass: LiveClassSession) => void;
}

/* ==================== STUDENT DASHBOARD ==================== */
export function StudentDashboardView({
  store,
  onNavigate,
  onSelectMaterial,
  onSelectSampleDoc,
  onSelectVideo,
  onJoinZoom,
}: StudentDashboardProps) {
  const watchedCount = store.videoLectures.filter((v) => v.watched).length;

  return (
    <div className="space-y-6 animate-view">
      {/* Hero Banner */}
      <section className="hero-surface relative overflow-hidden rounded-3xl p-6 shadow-card ring-1 ring-violet-100 sm:p-8 animate-card">
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700 shadow-xs ring-1 ring-violet-100">
              🎓 Student Portal
            </span>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[2rem] sm:leading-tight">
                Welcome back,{' '}
                <span className="bg-gradient-to-b from-violet-600 to-violet-700 bg-clip-text text-transparent">
                  {(store.activeUserName || 'Aarav Mehta').split(' ')[0]}
                </span>{' '}
                <span className="animate-wave" aria-hidden="true">👋</span>
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Pick up where you left off — watch lectures, read your PDF notes and practise with real
                documents.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => store.liveClasses[0] && onJoinZoom(store.liveClasses[0])}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-violet-600 to-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow-glow hover:from-violet-700 hover:to-violet-800"
              >
                <Video className="h-4 w-4" /> Join live class
              </button>
              <button
                type="button"
                onClick={() => onNavigate('video-lectures')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200 hover:bg-violet-50 hover:text-violet-700"
              >
                <Play className="h-4 w-4" /> Recorded lectures
              </button>
            </div>
          </div>
          <img
            src="/illustrations/dashboard-hero.svg"
            alt=""
            className="animate-float hidden h-[200px] w-[300px] object-contain drop-shadow-[0_18px_30px_rgba(124,58,237,0.25)] lg:block"
          />
        </div>
      </section>

      {/* 4 Simple KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="kpi-card kpi-violet flex items-center gap-4 animate-card" style={{ animationDelay: '40ms' }}>
          <div className="kpi-icon relative z-[1] flex h-12 w-12 items-center justify-center rounded-2xl">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Video Lectures</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={watchedCount} /> / {store.videoLectures.length}
            </div>
          </div>
        </div>

        <div className="kpi-card kpi-rose flex items-center gap-4 animate-card" style={{ animationDelay: '80ms' }}>
          <div className="kpi-icon relative z-[1] flex h-12 w-12 items-center justify-center rounded-2xl">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">PDF Study Notes</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={store.studyMaterials.length} />
            </div>
          </div>
        </div>

        <div className="kpi-card kpi-teal flex items-center gap-4 animate-card" style={{ animationDelay: '120ms' }}>
          <div className="kpi-icon relative z-[1] flex h-12 w-12 items-center justify-center rounded-2xl">
            <Receipt className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Sample Documents</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={store.sampleDocuments.length} />
            </div>
          </div>
        </div>

        <div className="kpi-card kpi-amber flex items-center gap-4 animate-card" style={{ animationDelay: '160ms' }}>
          <div className="kpi-icon relative z-[1] flex h-12 w-12 items-center justify-center rounded-2xl">
            <Video className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Live Meetings</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={store.liveClasses.length} />
            </div>
          </div>
        </div>
      </div>

      {/* Simple 2-Column Learning View */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs animate-card" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-800">Uploaded Video Lectures</h2>
            <button
              type="button"
              onClick={() => onNavigate('video-lectures')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-2.5">
            {store.videoLectures.slice(0, 5).map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onSelectVideo(vid)}
                className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left card-interactive hover:border-blue-200"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-transform group-hover:scale-105">
                    <Play className="h-4 w-4 fill-white ml-0.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-800">{vid.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {vid.module} • {vid.duration}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold text-blue-600">Watch</span>
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs animate-card" style={{ animationDelay: '240ms' }}>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm font-bold text-slate-800">Taught Lessons &amp; PDF Notes</h2>
              <button
                type="button"
                onClick={() => onNavigate('study-materials')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-2">
              {store.studyMaterials.slice(0, 3).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMaterial(m)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left card-interactive hover:border-blue-200"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-800">{m.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {m.module} • {m.size}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-600">
                    PDF
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs animate-card" style={{ animationDelay: '280ms' }}>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm font-bold text-slate-800">Upcoming Zoom / Live Classes</h2>
              <button
                type="button"
                onClick={() => onNavigate('live-classes')}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-2 mb-4">
              {store.liveClasses.slice(0, 2).map((cls) => (
                <div
                  key={cls.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 card-interactive"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-800">{cls.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {cls.date} • {cls.time}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJoinZoom(cls)}
                    className="shrink-0 rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between mb-2.5 pt-3 border-t border-slate-100">
              <h2 className="text-sm font-bold text-slate-800">Sample Reference Documents</h2>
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
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left card-interactive hover:border-blue-200"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-800">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {doc.category} • {formatINR(doc.amount)}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
      {/* Clean Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 p-6 text-white shadow-sm animate-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Welcome back, {store.activeUserName || 'Aarav Mehta'}!
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-blue-100">
              Watch uploaded video lectures, read PDF notes, and view reference documents anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => store.liveClasses[0] && onJoinZoom(store.liveClasses[0])}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 shadow-sm hover:bg-blue-50 active:scale-[0.98] transition"
            >
              <Video className="h-4 w-4" /> Join Live Meeting
            </button>
            <button
              type="button"
              onClick={() => onNavigate('video-lectures')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-500/40 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/30 hover:bg-blue-500/60 active:scale-[0.98] transition"
            >
              Recorded Lectures
            </button>
          </div>
        </div>
      </div>

      {/* 4 Simple KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs card-interactive animate-card" style={{ animationDelay: '40ms' }}>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Video Lectures</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={watchedCount} /> / {store.videoLectures.length}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs card-interactive animate-card" style={{ animationDelay: '80ms' }}>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">PDF Study Notes</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={store.studyMaterials.length} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs card-interactive animate-card" style={{ animationDelay: '120ms' }}>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Receipt className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Sample Documents</div>
            <div className="text-xl font-bold text-slate-900">
              <AnimatedNumber value={store.sampleDocuments.length} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs card-interactive animate-card" style={{ animationDelay: '160ms' }}>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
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

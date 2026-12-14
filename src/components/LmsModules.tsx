import React, { useState } from 'react';
import {
  Video,
  FileText,
  Play,
  Download,
  Plus,
  CheckCircle2,
  Trash2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Search,
  ExternalLink,
  X,
  Circle,
  Square,
  Copy,
} from 'lucide-react';
import { makeNotification } from '../store/erpStore';
import { saveMediaBlob, deleteMediaBlob } from '../store/mediaDb';
import type {
  CourseChapter,
  CourseItem,
  CourseLesson,
  ErpLmsStore,
  LiveClassSession,
  SampleDocumentCategory,
  SampleDocumentExercise,
  StudyMaterial,
  VideoLecture,
} from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

/* ---------------- COURSES (Create Courses, Chapters, Topics & Practical ERP Lessons) ---------------- */
export function CoursesView({
  store,
  updateStore,
  onNavigate,
  onOpenSampleDoc,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onNavigate: (tab: string) => void;
  onOpenSampleDoc: (doc: SampleDocumentExercise) => void;
}) {
  const [expandedId, setExpandedId] = useState<string>(store.courses[0]?.id || '');
  const [showCreate, setShowCreate] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    level: 'Intermediate',
    duration: '6 Weeks',
    instructor: 'Prof. R. K. Shah',
    description: '',
  });
  const [chapterTitle, setChapterTitle] = useState('');
  const [lessonForm, setLessonForm] = useState<{
    chapterId: string;
    title: string;
    topic: string;
    duration: string;
    erpTargetTab: string;
    sampleDocId: string;
  }>({
    chapterId: '',
    title: '',
    topic: '',
    duration: '30 mins',
    erpTargetTab: 'sales',
    sampleDocId: '',
  });

  const canManage = store.activeRole !== 'Student';

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title.trim()) return;
    const newCourse: CourseItem = {
      id: 'crs-' + Date.now(),
      title: courseForm.title.trim(),
      level: courseForm.level,
      duration: courseForm.duration,
      lessons: 0,
      progress: 0,
      enrolled: 1,
      instructor: courseForm.instructor,
      description: courseForm.description.trim() || 'Practical cloud accounting course.',
      chapters: [],
    };
    updateStore((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
      notifications: [
        makeNotification('New Course Published', newCourse.title, 'System'),
        ...prev.notifications,
      ],
    }));
    setExpandedId(newCourse.id);
    setCourseForm({ title: '', level: 'Intermediate', duration: '6 Weeks', instructor: 'Prof. R. K. Shah', description: '' });
    setShowCreate(false);
  };

  const handleAddChapter = (courseId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterTitle.trim()) return;
    const ch: CourseChapter = {
      id: 'ch-' + Date.now(),
      title: chapterTitle.trim(),
      lessons: [],
    };
    updateStore((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === courseId ? { ...c, chapters: [...c.chapters, ch] } : c
      ),
    }));
    setChapterTitle('');
    setLessonForm((f) => ({ ...f, chapterId: ch.id }));
  };

  const handleAddLesson = (courseId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonForm.title.trim() || !lessonForm.chapterId) return;
    const newLesson: CourseLesson = {
      id: 'ls-' + Date.now(),
      title: lessonForm.title.trim(),
      topic: lessonForm.topic.trim() || 'Practical',
      duration: lessonForm.duration || '25 mins',
      completed: false,
      erpTargetTab: lessonForm.erpTargetTab,
      sampleDocId: lessonForm.sampleDocId || undefined,
    };
    updateStore((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const chapters = c.chapters.map((ch) =>
          ch.id === lessonForm.chapterId ? { ...ch, lessons: [...ch.lessons, newLesson] } : ch
        );
        const total = chapters.reduce((s, ch) => s + ch.lessons.length, 0);
        const done = chapters.reduce((s, ch) => s + ch.lessons.filter((l) => l.completed).length, 0);
        return {
          ...c,
          chapters,
          lessons: total,
          progress: total > 0 ? Math.round((done / total) * 100) : 0,
        };
      }),
    }));
    setLessonForm((f) => ({ ...f, title: '', topic: '' }));
  };

  const toggleLessonComplete = (courseId: string, chapterId: string, lessonId: string) => {
    updateStore((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const chapters = c.chapters.map((ch) =>
          ch.id !== chapterId
            ? ch
            : {
              ...ch,
              lessons: ch.lessons.map((l) =>
                l.id === lessonId ? { ...l, completed: !l.completed } : l
              ),
            }
        );
        const total = chapters.reduce((s, ch) => s + ch.lessons.length, 0);
        const done = chapters.reduce((s, ch) => s + ch.lessons.filter((l) => l.completed).length, 0);
        return {
          ...c,
          chapters,
          lessons: total,
          progress: total > 0 ? Math.round((done / total) * 100) : 0,
        };
      }),
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Courses &amp; Practical Curriculum</h1>
          <p className="text-xs text-slate-500">
            Create courses, chapters, topics, and practical accounting lessons linked directly to ERP modules
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Create Course
          </button>
        )}
      </div>

      {showCreate && canManage && (
        <form
          onSubmit={handleCreateCourse}
          className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            type="text"
            placeholder="Course Title"
            value={courseForm.title}
            onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            required
          />
          <select
            value={courseForm.level}
            onChange={(e) => setCourseForm({ ...courseForm, level: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            <option>Beginner to Pro</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
          <input
            type="text"
            placeholder="Duration (e.g. 6 Weeks)"
            value={courseForm.duration}
            onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Instructor Name"
            value={courseForm.instructor}
            onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Course summary / description"
            value={courseForm.description}
            onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Save Course
          </button>
        </form>
      )}

      <div className="space-y-4">
        {store.courses.map((c) => {
          const isExpanded = expandedId === c.id;
          return (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {c.level}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {c.duration} • {c.chapters.length} Chapters • {c.lessons} Lessons
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-600" /> {c.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Instructor: {c.instructor} • {c.enrolled} Enrolled
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-36">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                      <span>Progress</span>
                      <span>{c.progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${c.progress}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? '' : c.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {isExpanded ? 'Hide Syllabus' : 'Open Syllabus'}
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStore((prev) => ({
                          ...prev,
                          courses: prev.courses.filter((x) => x.id !== c.id),
                        }))
                      }
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete Course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-100 pt-4 space-y-4">
                  {c.chapters.map((ch) => (
                    <div key={ch.id} className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5">
                      <div className="text-xs font-bold text-slate-800">{ch.title}</div>
                      {ch.lessons.length === 0 ? (
                        <div className="text-xs text-slate-400">No lessons added to this chapter yet.</div>
                      ) : (
                        <div className="space-y-2">
                          {ch.lessons.map((ls) => {
                            const sampleDoc = ls.sampleDocId
                              ? store.sampleDocuments.find((d) => d.id === ls.sampleDocId)
                              : undefined;
                            return (
                              <div
                                key={ls.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 border border-slate-100"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleLessonComplete(c.id, ch.id, ls.id)}
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${ls.completed
                                      ? 'border-emerald-500 bg-emerald-500 text-white'
                                      : 'border-slate-300 text-transparent hover:border-blue-500'
                                      }`}
                                    title="Toggle lesson completed"
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </button>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-slate-800">
                                      {ls.title}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      Topic: {ls.topic} • {ls.duration}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {sampleDoc && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenSampleDoc(sampleDoc)}
                                      className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                                    >
                                      View Sample Bill
                                    </button>
                                  )}
                                  {ls.erpTargetTab && (
                                    <button
                                      type="button"
                                      onClick={() => onNavigate(ls.erpTargetTab!)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                                    >
                                      Practice in ERP <ArrowRight className="h-3 w-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}

                  {canManage && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <form
                        onSubmit={(e) => handleAddChapter(c.id, e)}
                        className="flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                      >
                        <input
                          type="text"
                          placeholder="New Chapter Title..."
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          + Chapter
                        </button>
                      </form>

                      {c.chapters.length > 0 && (
                        <form
                          onSubmit={(e) => handleAddLesson(c.id, e)}
                          className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                        >
                          <select
                            value={lessonForm.chapterId || c.chapters[0]?.id}
                            onChange={(e) => setLessonForm({ ...lessonForm, chapterId: e.target.value })}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                          >
                            {c.chapters.map((ch) => (
                              <option key={ch.id} value={ch.id}>
                                {ch.title}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Lesson Title..."
                            value={lessonForm.title}
                            onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                            className="flex-1 min-w-[140px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <select
                            value={lessonForm.erpTargetTab}
                            onChange={(e) =>
                              setLessonForm({ ...lessonForm, erpTargetTab: e.target.value })
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                          >
                            <option value="master-data">ERP: Master Data</option>
                            <option value="sales">ERP: Sales</option>
                            <option value="purchases">ERP: Purchases</option>
                            <option value="accounting">ERP: Accounting</option>
                            <option value="banking">ERP: Banking</option>
                            <option value="inventory">ERP: Inventory</option>
                            <option value="e-filing">ERP: E-Filing</option>
                          </select>
                          <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            + Lesson
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- LIVE CLASSES (ZOOM + ATTENDANCE + RECORDING LINKS) ---------------- */
export function LiveClassesView({
  store,
  updateStore,
  onJoinZoom,
  isRecording,
  elapsedFormatted,
  recorderError,
  onStartRecording,
  onStopRecording,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onJoinZoom: (cls: LiveClassSession) => void;
  isRecording: boolean;
  elapsedFormatted: string;
  recorderError: string | null;
  onStartRecording: (title: string, module?: string, classId?: string) => void;
  onStopRecording: () => void;
}) {
  const [instantTitle, setInstantTitle] = useState('Live Practical Accounting Session');
  const [instantZoomLink, setInstantZoomLink] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    date: '23 May',
    time: '05:00 PM',
    instructor: store.activeUserName || 'Prof. R. K. Shah',
    meetingId: '894 7710 2291',
    passcode: 'ERP2025',
    zoomUrl: 'https://zoom.us/j/89477102291',
    recordingUrl: '',
    batch: 'Morning Batch A',
  });
  const [recordingClassId, setRecordingClassId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const canManage = store.activeRole !== 'Student';

  const startInstantMeeting = (provider: 'zoom' | 'instant') => {
    const cleanTitle = instantTitle.trim() || 'Online Practical Accounting Meeting';
    const roomSlug =
      'LearnPractice-' +
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 24) +
      '-' +
      Date.now().toString().slice(-4);

    const url =
      provider === 'zoom'
        ? instantZoomLink.trim() || 'https://zoom.us/start/videomeeting'
        : `https://meet.jit.si/${roomSlug}`;

    const created: LiveClassSession = {
      id: 'lc-' + Date.now(),
      title: cleanTitle,
      platform: provider === 'zoom' ? 'Zoom Meeting' : 'Instant Online Meeting',
      date: 'Today',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dayBadge: new Date().getDate().toString().padStart(2, '0'),
      color: provider === 'zoom' ? 'indigo' : 'sky',
      meetingId: provider === 'zoom' ? 'Zoom Instant' : roomSlug,
      passcode: provider === 'zoom' ? 'Host Room' : 'Open Link',
      zoomUrl: url,
      instructor: store.activeUserName || 'Admin',
      batch: 'Live Online',
      status: 'Live',
      attendanceRollNos: [],
    };

    updateStore((prev) => ({
      ...prev,
      liveClasses: [created, ...prev.liveClasses],
      notifications: [
        makeNotification(
          provider === 'zoom' ? 'Zoom Meeting Started' : 'Instant Online Meeting Started',
          `${created.title} — Join link is ready for students/participants.`,
          'Class'
        ),
        ...prev.notifications,
      ],
    }));

    onJoinZoom(created);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const dayBadge = form.date.split(' ')[0] || '23';
    const created: LiveClassSession = {
      id: 'lc-' + Date.now(),
      title: form.title.trim(),
      platform: 'Live on Zoom',
      date: form.date,
      time: form.time,
      dayBadge,
      color: 'sky',
      meetingId: form.meetingId,
      passcode: form.passcode,
      zoomUrl: form.zoomUrl.trim() || `https://zoom.us/j/${form.meetingId.replace(/\s+/g, '')}`,
      recordingUrl: form.recordingUrl.trim() || undefined,
      instructor: form.instructor,
      batch: form.batch,
      status: 'Upcoming',
      attendanceRollNos: [],
    };
    updateStore((prev) => ({
      ...prev,
      liveClasses: [created, ...prev.liveClasses],
      notifications: [
        makeNotification(
          'Live Zoom Class Scheduled',
          `${created.title} on ${created.date} at ${created.time}`,
          'Class'
        ),
        ...prev.notifications,
      ],
    }));
    setForm({ ...form, title: '', recordingUrl: '' });
    setShowForm(false);
  };

  const attachRecordingUrl = (classId: string, url: string) => {
    const targetCls = store.liveClasses.find((c) => c.id === classId);
    const lectureEntry: VideoLecture | null = targetCls
      ? {
          id: 'vid-' + Date.now(),
          title: targetCls.title,
          duration: '40:00',
          module: 'Taught Notes',
          recordedDate: targetCls.date,
          instructor: targetCls.instructor,
          watched: false,
          gradient: 'from-blue-600 to-indigo-700',
          chapters: ['00:00 Recorded Live Session'],
          videoUrl: url,
        }
      : null;

    updateStore((prev) => ({
      ...prev,
      liveClasses: prev.liveClasses.map((cls) =>
        cls.id === classId ? { ...cls, recordingUrl: url, status: 'Completed' } : cls
      ),
      videoLectures: lectureEntry ? [lectureEntry, ...prev.videoLectures] : prev.videoLectures,
      notifications: lectureEntry
        ? [
            makeNotification(
              'Recording Added to Dashboard',
              `"${lectureEntry.title}" published to Video Lectures.`,
              'Material'
            ),
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
  };

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Zoom &amp; Online Meetings</h1>
          <p className="text-xs text-slate-500">
            Start instant Zoom / online video meetings right now &amp; auto-save lecture recordings to Dashboard
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Close' : 'Schedule Class'}
          </button>
        )}
      </div>

      {canManage && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Video className="h-4 w-4 text-blue-600" /> Instant Online Meeting &amp; Auto-Record Studio
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Start a live meeting right now, or record your screen + voice during Zoom — saved lectures appear automatically on Dashboard &amp; Video Lectures.
              </p>
            </div>
            {isRecording ? (
              <button
                type="button"
                onClick={onStopRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700 animate-pulse"
              >
                <Square className="h-3.5 w-3.5 fill-white" /> Stop &amp; Auto-Save ({elapsedFormatted})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartRecording(instantTitle, 'Taught Notes')}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                <Circle className="h-3.5 w-3.5 fill-rose-600 text-rose-600" /> Record Lecture (Auto-Save)
              </button>
            )}
          </div>

          {recorderError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {recorderError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              placeholder="Meeting / Lecture Topic"
              value={instantTitle}
              onChange={(e) => setInstantTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              type="url"
              placeholder="Optional: Your Zoom Join/Host Link"
              value={instantZoomLink}
              onChange={(e) => setInstantZoomLink(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={() => startInstantMeeting('instant')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Video className="h-3.5 w-3.5" /> Start Instant Online Meeting
            </button>
            <button
              type="button"
              onClick={() => startInstantMeeting('zoom')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Launch Zoom Meeting
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Note: Instant Online Meeting creates a live browser video room immediately (no API keys needed). Automatic pull of Zoom Cloud recordings requires Zoom Server-to-Server OAuth credentials; use &ldquo;Record Lecture (Auto-Save)&rdquo; or paste your Zoom recording link below to publish directly to the Dashboard.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {canManage && showForm && (
          <form
            onSubmit={handleAdd}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Plus className="h-4 w-4 text-blue-600" /> Schedule Zoom Class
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
                placeholder="Session Topic (e.g. ITR Filing Demo)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Date (e.g. 23 May)"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Time (e.g. 05:00 PM)"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="url"
                placeholder="Zoom Join Link (https://zoom.us/j/...)"
                value={form.zoomUrl}
                onChange={(e) => setForm({ ...form, zoomUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Meeting ID"
                  value={form.meetingId}
                  onChange={(e) => setForm({ ...form, meetingId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Passcode"
                  value={form.passcode}
                  onChange={(e) => setForm({ ...form, passcode: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Instructor & Batch"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:col-span-2 lg:col-span-2"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Schedule &amp; Notify Students
              </button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {store.liveClasses.map((cls) => (
            <div
              key={cls.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                    {cls.dayBadge}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-800">{cls.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          cls.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : cls.status === 'Live'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {cls.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {cls.instructor} • {cls.batch} • {cls.date} at {cls.time} • ID: {cls.meetingId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {canManage && !isRecording && (
                    <button
                      type="button"
                      onClick={() => onStartRecording(cls.title, 'Taught Notes', cls.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Circle className="h-3 w-3 fill-rose-600 text-rose-600" /> Record
                    </button>
                  )}
                  {canManage && (
                    <button
                      type="button"
                      onClick={() =>
                        setRecordingClassId(recordingClassId === cls.id ? null : cls.id)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Attach Recording Link
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(cls.zoomUrl);
                      setCopiedId(cls.id);
                      setTimeout(() => setCopiedId(null), 1600);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedId === cls.id ? 'Copied!' : 'Copy Link'}
                  </button>
                  {cls.recordingUrl && (
                    <a
                      href={cls.recordingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                    >
                      Recording <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onJoinZoom(cls)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Video className="h-4 w-4" /> Join Meeting
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStore((prev) => ({
                          ...prev,
                          liveClasses: prev.liveClasses.filter((x) => x.id !== cls.id),
                        }))
                      }
                      className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {canManage && recordingClassId === cls.id && (
                <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">
                    Paste Zoom Recording URL for students:
                  </span>
                  <input
                    type="url"
                    placeholder="https://zoom.us/rec/... (saves on blur)"
                    defaultValue={cls.recordingUrl || ''}
                    onBlur={(e) => {
                      if (e.target.value.trim()) {
                        attachRecordingUrl(cls.id, e.target.value.trim());
                        setRecordingClassId(null);
                      }
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs w-full sm:w-80"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- STUDY MATERIALS (PDF UPLOAD/PREVIEW/DOWNLOAD + REAL SAMPLE DOCS) ---------------- */
export function StudyMaterialsView({
  store,
  updateStore,
  onSelectMaterial,
  onSelectSampleDoc,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onSelectMaterial: (mat: StudyMaterial) => void;
  onSelectSampleDoc: (doc: SampleDocumentExercise) => void;
}) {
  const [tab, setTab] = useState<'pdfs' | 'sample-docs'>('pdfs');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    module: 'Taught Notes',
    courseId: store.courses[0]?.id || '',
    summary: '',
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const [docForm, setDocForm] = useState<{
    title: string;
    category: SampleDocumentCategory;
    docNumber: string;
    docDate: string;
    partyName: string;
    amount: string;
    instructions: string;
    fileName?: string;
    fileDataUrl?: string;
    fileMime?: string;
  }>({
    title: '',
    category: 'Purchase Bill',
    docNumber: '',
    docDate: '2025-05-17',
    partyName: '',
    amount: '',
    instructions: '',
  });

  const canUpload = store.activeRole !== 'Student';

  const handleAddPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    let mediaKey: string | undefined;
    let sizeLabel = '1.8 MB';
    let fileName: string | undefined;

    if (pdfFile) {
      mediaKey = 'pdf-' + Date.now();
      await saveMediaBlob(mediaKey, pdfFile);
      sizeLabel = `${(pdfFile.size / (1024 * 1024)).toFixed(2)} MB`;
      fileName = pdfFile.name;
    }

    const item: StudyMaterial = {
      id: 'sm-' + Date.now(),
      title: form.title.trim(),
      courseId: form.courseId || undefined,
      type: 'PDF Document',
      size: sizeLabel,
      module: form.module,
      uploadedAt: '2025-05-17',
      summary:
        form.summary.trim() ||
        'Practical accounting PDF workbook uploaded to browser storage.',
      mediaKey,
      fileName,
    };

    updateStore((prev) => ({
      ...prev,
      studyMaterials: [item, ...prev.studyMaterials],
      notifications: [
        makeNotification('New PDF Study Material', `${item.title} (${item.module}) uploaded`, 'Material'),
        ...prev.notifications,
      ],
    }));
    setForm({ title: '', module: 'Accounting', courseId: store.courses[0]?.id || '', summary: '' });
    setPdfFile(null);
    setShowForm(false);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      alert('Please select a sample bill image or PDF under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileMime: file.type,
        fileDataUrl: String(reader.result),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddSampleDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.title.trim() || !docForm.partyName.trim()) return;
    const created: SampleDocumentExercise = {
      id: 'sdoc-' + Date.now(),
      title: docForm.title.trim(),
      category: docForm.category,
      docNumber: docForm.docNumber.trim() || `DOC-${Date.now().toString().slice(-4)}`,
      docDate: docForm.docDate,
      partyName: docForm.partyName.trim(),
      amount: Number(docForm.amount) || 0,
      instructions:
        docForm.instructions.trim() ||
        'Enter this real-world document inside your Training Sandbox and verify tax & ledger impact.',
      uploadedBy: store.activeUserName || 'Prof. R. K. Shah',
      uploadedAt: '2025-05-17',
      fileName: docForm.fileName,
      fileDataUrl: docForm.fileDataUrl,
      fileMime: docForm.fileMime,
      fields: [
        ['Document Category', docForm.category],
        ['Reference Number', docForm.docNumber || 'Auto'],
      ],
    };
    updateStore((prev) => ({
      ...prev,
      sampleDocuments: [created, ...prev.sampleDocuments],
      notifications: [
        makeNotification('New Practical Sample Document', `${created.title} (${created.category})`, 'Material'),
        ...prev.notifications,
      ],
    }));
    setDocForm({
      title: '',
      category: 'Purchase Bill',
      docNumber: '',
      docDate: '2025-05-17',
      partyName: '',
      amount: '',
      instructions: '',
    });
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const filteredPdfs = store.studyMaterials.filter(
    (m) => !q || m.title.toLowerCase().includes(q) || m.module.toLowerCase().includes(q)
  );
  const filteredDocs = store.sampleDocuments.filter(
    (d) =>
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      d.partyName.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Study Materials &amp; Taught Notes
          </h1>
          <p className="text-xs text-slate-500">
            Add PDF notes of whatever you taught and attach sample reference bills &amp; documents
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setTab('pdfs');
                setShowForm(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === 'pdfs' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
              PDF Workbooks ({filteredPdfs.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('sample-docs');
                setShowForm(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === 'sample-docs' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
              Sample Bills ({filteredDocs.length})
            </button>
          </div>
          {canUpload && (
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? 'Close' : tab === 'pdfs' ? 'Upload PDF' : 'Add Sample Bill'}
            </button>
          )}
        </div>
      </div>

      {tab === 'pdfs' ? (
        <div className="space-y-4">
          {canUpload && showForm && (
            <form
              onSubmit={handleAddPdf}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-rose-600" /> Upload PDF Material
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="PDF Title (e.g. TDS Practical Guide)"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <select
                  value={form.module}
                  onChange={(e) => setForm({ ...form, module: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <option>Taught Notes</option>
                  <option>Purchase Bills</option>
                  <option>Sales Bills</option>
                  <option>Bank Statements</option>
                  <option>Delivery Challans</option>
                  <option>Orders</option>
                  <option>GST / e-Filing</option>
                  <option>General</option>
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Practical summary / notes..."
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-[11px] font-medium text-slate-600 cursor-pointer hover:bg-slate-100">
                  {pdfFile ? `Selected PDF: ${pdfFile.name}` : 'Select .PDF File (Stored in Browser IndexedDB)'}
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Upload &amp; Notify Students
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPdfs.map((mat) => (
              <div
                key={mat.id}
                onClick={() => onSelectMaterial(mat)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-xs font-bold text-rose-600 border border-rose-100">
                      PDF
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {mat.module}
                      </span>
                      {canUpload && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (mat.mediaKey) deleteMediaBlob(mat.mediaKey).catch(() => { });
                            updateStore((prev) => ({
                              ...prev,
                              studyMaterials: prev.studyMaterials.filter((x) => x.id !== mat.id),
                            }));
                          }}
                          className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-800">{mat.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{mat.summary}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                  <span>{mat.size}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-600">
                    <Download className="h-3.5 w-3.5" /> Preview / Download
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {canUpload && showForm && (
            <form
              onSubmit={handleAddSampleDoc}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-blue-600" /> Upload Sample Exercise Document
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
                  placeholder="Exercise Title (e.g. Om Traders Tax Bill #812)"
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <select
                  value={docForm.category}
                  onChange={(e) =>
                    setDocForm({ ...docForm, category: e.target.value as SampleDocumentCategory })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <option value="Purchase Bill">Purchase Bill</option>
                  <option value="Sales Bill">Sales Bill</option>
                  <option value="Bank Statement">Bank Statement</option>
                  <option value="Delivery Challan">Delivery Challan</option>
                  <option value="Sales / Purchase Order">Sales / Purchase Order</option>
                </select>
                <input
                  type="text"
                  placeholder="Doc / Bill No."
                  value={docForm.docNumber}
                  onChange={(e) => setDocForm({ ...docForm, docNumber: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={docForm.docDate}
                  onChange={(e) => setDocForm({ ...docForm, docDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Party / Bank Name"
                  value={docForm.partyName}
                  onChange={(e) => setDocForm({ ...docForm, partyName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  required
                />
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={docForm.amount}
                  onChange={(e) => setDocForm({ ...docForm, amount: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Instructions for students..."
                value={docForm.instructions}
                onChange={(e) => setDocForm({ ...docForm, instructions: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-[11px] font-medium text-slate-600 cursor-pointer hover:bg-slate-100">
                  {docForm.fileName ? `Attached: ${docForm.fileName}` : 'Attach Real Bill Image / PDF (Optional)'}
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileAttach}
                    className="hidden"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Publish Exercise Document
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => onSelectSampleDoc(doc)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700">
                      {doc.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{doc.docNumber}</span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-800">{doc.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{doc.instructions}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="font-semibold text-slate-700">{doc.partyName}</span>
                  <span className="font-bold text-blue-600">Open &amp; Practice →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- VIDEO LECTURES (UPLOAD MP4/WEBM TO INDEXEDDB OR LINK + PLAYBACK) ---------------- */
export function VideoLecturesView({
  store,
  updateStore,
  onSelectVideo,
}: {
  store: ErpLmsStore;
  updateStore: StoreUpdater;
  onSelectVideo: (vid: VideoLecture) => void;
}) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    duration: '35:00',
    module: 'Taught Notes',
    instructor: 'Prof. R. K. Shah',
    videoUrl: '',
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const canUpload = store.activeRole !== 'Student';

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    let mediaKey: string | undefined;
    let fileName: string | undefined;

    if (videoFile) {
      mediaKey = 'vid-' + Date.now();
      await saveMediaBlob(mediaKey, videoFile);
      fileName = videoFile.name;
    }

    const vid: VideoLecture = {
      id: 'vid-' + Date.now(),
      title: form.title.trim(),
      duration: form.duration || '30:00',
      module: form.module,
      recordedDate: '17 May 2025',
      instructor: form.instructor,
      watched: false,
      gradient: 'from-blue-600 to-indigo-700',
      chapters: ['00:00 Topic Overview', '12:00 Practical Walkthrough'],
      videoUrl: form.videoUrl.trim() || undefined,
      mediaKey,
      fileName,
    };
    updateStore((prev) => ({
      ...prev,
      videoLectures: [vid, ...prev.videoLectures],
      notifications: [
        makeNotification('New Video Lecture Published', `${vid.title} (${vid.duration})`, 'Material'),
        ...prev.notifications,
      ],
    }));
    setForm({ ...form, title: '', videoUrl: '' });
    setVideoFile(null);
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const filteredVideos = store.videoLectures.filter(
    (v) => !q || v.title.toLowerCase().includes(q) || v.module.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Video Lectures</h1>
          <p className="text-xs text-slate-500">
            Upload your recorded .MP4/.WebM lecture videos or share video links for students to watch anytime
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search lectures..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          {canUpload && (
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? 'Close' : 'Upload Lecture'}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {canUpload && showForm && (
          <form
            onSubmit={handleAdd}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Video className="h-4 w-4 text-blue-600" /> Upload Video Lecture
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
                type="text"
                placeholder="Lecture Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <input
                type="text"
                placeholder="Duration (e.g. 42:10)"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <select
                value={form.module}
                onChange={(e) => setForm({ ...form, module: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <option>Taught Notes</option>
                <option>Purchase Bills</option>
                <option>Sales Bills</option>
                <option>Bank Statements</option>
                <option>Delivery Challans</option>
                <option>Orders</option>
                <option>GST / e-Filing</option>
                <option>General</option>
              </select>
              <input
                type="text"
                placeholder="Faculty Name"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="url"
                placeholder="Video Link URL (Optional)"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-center text-[11px] font-medium text-slate-600 cursor-pointer hover:bg-slate-100">
                {videoFile ? `Selected Video: ${videoFile.name}` : 'Upload .MP4 / .WebM Video File (IndexedDB)'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Publish Lecture
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVideos.map((vid) => (
            <div
              key={vid.id}
              onClick={() => onSelectVideo(vid)}
              className="cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-blue-300"
            >
              <div
                className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${vid.gradient || 'from-blue-600 to-indigo-700'
                  }`}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-md">
                  <Play className="h-5 w-5 fill-slate-900 ml-0.5" />
                </span>
                <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
                  {vid.duration}
                </span>
                {vid.watched && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                    <CheckCircle2 className="h-3 w-3" /> Watched
                  </span>
                )}
                {canUpload && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (vid.mediaKey) deleteMediaBlob(vid.mediaKey).catch(() => { });
                      updateStore((prev) => ({
                        ...prev,
                        videoLectures: prev.videoLectures.filter((x) => x.id !== vid.id),
                      }));
                    }}
                    className="absolute top-2 right-2 rounded-lg bg-black/50 p-1.5 text-white hover:bg-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold text-blue-600">
                  {vid.module} {vid.mediaKey ? '• Local Video File' : ''}
                </div>
                <h3 className="mt-0.5 text-sm font-bold text-slate-800">{vid.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {vid.instructor} • {vid.recordedDate}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

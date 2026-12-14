import React, { useState, useEffect } from 'react';
import {
  Plus,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Users,
  Award,
  Clock,
  Printer,
  Download,
  Trash2,
  ArrowRight,
  Search,
  X,
} from 'lucide-react';
import { makeNotification } from '../store/erpStore';
import { exportToExcelHtml } from '../utils/exportUtils';
import type {
  AssignmentItem,
  AssignmentSubmission,
  CertificateRecord,
  ErpLmsStore,
  ExamAttempt,
  ExamItem,
  SampleDocumentExercise,
} from '../types/erp';

type StoreUpdater = (updater: (prev: ErpLmsStore) => ErpLmsStore) => void;

/* ---------------- ASSIGNMENTS (Create + ERP Link + Student Submission + Teacher Grading & Feedback) ---------------- */
export function AssignmentsView({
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
  const [showCreate, setShowCreate] = useState(false);
  const [newAsg, setNewAsg] = useState({
    title: '',
    module: 'Purchases',
    erpTargetTab: 'purchases',
    sampleDocId: '',
    dueDate: '28 May 2025',
    maxMarks: '50',
    instructions: '',
  });
  const [submitOpenId, setSubmitOpenId] = useState<string | null>(null);
  const [subForm, setSubForm] = useState({ voucherRef: '', notes: '' });
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [gradeDraft, setGradeDraft] = useState<Record<string, { marks: string; feedback: string }>>({});

  const canManage = store.activeRole !== 'Student';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsg.title.trim()) return;
    const created: AssignmentItem = {
      id: 'asg-' + Date.now(),
      title: newAsg.title.trim(),
      module: newAsg.module,
      erpTargetTab: newAsg.erpTargetTab,
      sampleDocId: newAsg.sampleDocId || undefined,
      instructions:
        newAsg.instructions.trim() ||
        'Complete this practical exercise in Training Sandbox and submit your voucher number.',
      dueDate: newAsg.dueDate,
      maxMarks: Number(newAsg.maxMarks) || 50,
      submittedCount: 0,
      status: 'Active',
      mySubmission: 'Pending',
      score: null,
      submissions: [],
    };
    updateStore((prev) => ({
      ...prev,
      assignments: [created, ...prev.assignments],
      notifications: [
        makeNotification('New Practical Assignment', `${created.title} (Due ${created.dueDate})`, 'Assignment'),
        ...prev.notifications,
      ],
    }));
    setNewAsg({
      title: '',
      module: 'Purchases',
      erpTargetTab: 'purchases',
      sampleDocId: '',
      dueDate: '28 May 2025',
      maxMarks: '50',
      instructions: '',
    });
    setShowCreate(false);
  };

  const handleStudentSubmit = (asgId: string, e: React.FormEvent) => {
    e.preventDefault();
    const submission: AssignmentSubmission = {
      id: 'sub-' + Date.now(),
      studentName: store.activeUserName || 'Aarav Mehta',
      rollNo: 'LP-2025-101',
      submittedAt: '17 May 2025',
      voucherRef: subForm.voucherRef.trim() || 'SANDBOX-POSTED',
      notes: subForm.notes.trim() || 'Practical entry completed in Training Sandbox.',
      marks: null,
      feedback: '',
      status: 'Submitted',
    };
    updateStore((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === asgId
          ? {
              ...a,
              mySubmission: 'Submitted',
              submittedCount: a.submittedCount + 1,
              submissionNote: `${submission.voucherRef} — ${submission.notes}`,
              submissions: [submission, ...a.submissions],
            }
          : a
      ),
      notifications: [
        makeNotification('Assignment Submitted', `${submission.studentName} submitted ${subForm.voucherRef}`, 'Assignment'),
        ...prev.notifications,
      ],
    }));
    setSubmitOpenId(null);
    setSubForm({ voucherRef: '', notes: '' });
  };

  const handleGrade = (asgId: string, subId: string) => {
    const draft = gradeDraft[subId];
    if (!draft || draft.marks === '') return;
    const numericMarks = Number(draft.marks);
    updateStore((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== asgId) return a;
        const submissions = a.submissions.map((s) =>
          s.id === subId
            ? {
                ...s,
                marks: numericMarks,
                feedback: draft.feedback || 'Verified practical voucher entry.',
                status: 'Graded' as const,
              }
            : s
        );
        return {
          ...a,
          score: numericMarks,
          feedback: draft.feedback || a.feedback,
          submissions,
        };
      }),
      notifications: [
        makeNotification('Assignment Graded', `Marks awarded: ${numericMarks}`, 'Assignment'),
        ...prev.notifications,
      ],
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-blue-600" /> Practical Assignments
          </h1>
          <p className="text-xs text-slate-500">
            Real accounting exercises linked to ERP modules with student submissions &amp; teacher grading
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Create Assignment
          </button>
        )}
      </div>

      {showCreate && canManage && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input
            type="text"
            placeholder="Assignment Title"
            value={newAsg.title}
            onChange={(e) => setNewAsg({ ...newAsg, title: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            required
          />
          <select
            value={newAsg.erpTargetTab}
            onChange={(e) => setNewAsg({ ...newAsg, erpTargetTab: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            <option value="purchases">ERP: Purchases</option>
            <option value="sales">ERP: Sales</option>
            <option value="banking">ERP: Banking</option>
            <option value="accounting">ERP: Accounting</option>
            <option value="e-filing">ERP: E-Filing</option>
          </select>
          <select
            value={newAsg.sampleDocId}
            onChange={(e) => setNewAsg({ ...newAsg, sampleDocId: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          >
            <option value="">Attach Sample Document (Optional)</option>
            {store.sampleDocuments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Due Date (e.g. 28 May 2025)"
            value={newAsg.dueDate}
            onChange={(e) => setNewAsg({ ...newAsg, dueDate: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Max Marks"
            value={newAsg.maxMarks}
            onChange={(e) => setNewAsg({ ...newAsg, maxMarks: e.target.value })}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Instructions for students..."
            value={newAsg.instructions}
            onChange={(e) => setNewAsg({ ...newAsg, instructions: e.target.value })}
            className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Publish Assignment
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {store.assignments.map((a) => {
          const sampleDoc = a.sampleDocId
            ? store.sampleDocuments.find((d) => d.id === a.sampleDocId)
            : undefined;
          return (
            <div
              key={a.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                    {a.module}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Due: {a.dueDate}</span>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            assignments: prev.assignments.filter((x) => x.id !== a.id),
                          }))
                        }
                        className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-slate-800">{a.title}</h3>
                {a.instructions && (
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{a.instructions}</p>
                )}
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Max Marks: {a.maxMarks} • {a.submittedCount} Submissions
                </p>
                {a.feedback && (
                  <div className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    <strong>Teacher Feedback:</strong> {a.feedback}
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {sampleDoc && (
                      <button
                        type="button"
                        onClick={() => onOpenSampleDoc(sampleDoc)}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800"
                      >
                        Sample Bill
                      </button>
                    )}
                    {a.erpTargetTab && (
                      <button
                        type="button"
                        onClick={() => onNavigate(a.erpTargetTab!)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        Open ERP <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {canManage ? (
                    <button
                      type="button"
                      onClick={() => setReviewId(reviewId === a.id ? null : a.id)}
                      className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Grade Submissions ({a.submissions.length})
                    </button>
                  ) : a.mySubmission === 'Submitted' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />{' '}
                      {a.score !== null ? `Graded: ${a.score}/${a.maxMarks}` : 'Submitted'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSubmitOpenId(submitOpenId === a.id ? null : a.id)}
                      className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Submit Practical
                    </button>
                  )}
                </div>

                {submitOpenId === a.id && (
                  <form
                    onSubmit={(e) => handleStudentSubmit(a.id, e)}
                    className="rounded-xl bg-slate-50 p-3 space-y-2 border border-slate-200"
                  >
                    <input
                      type="text"
                      placeholder="Voucher No. Entered (e.g. PI-2025-051)"
                      value={subForm.voucherRef}
                      onChange={(e) => setSubForm({ ...subForm, voucherRef: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Notes / GST & Ledger observations..."
                      value={subForm.notes}
                      onChange={(e) => setSubForm({ ...subForm, notes: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white"
                    >
                      Confirm Submission
                    </button>
                  </form>
                )}

                {canManage && reviewId === a.id && (
                  <div className="rounded-xl bg-slate-50 p-3 space-y-2 border border-slate-200">
                    {a.submissions.length === 0 ? (
                      <div className="text-xs text-slate-400 text-center py-2">
                        No student submissions yet.
                      </div>
                    ) : (
                      a.submissions.map((sub) => (
                        <div key={sub.id} className="rounded-lg bg-white p-2.5 border border-slate-100 text-xs space-y-1.5">
                          <div className="flex justify-between font-semibold text-slate-800">
                            <span>
                              {sub.studentName} ({sub.rollNo}) • Ref: {sub.voucherRef}
                            </span>
                            <span className="text-emerald-700">
                              {sub.status === 'Graded' ? `${sub.marks}/${a.maxMarks}` : 'Pending'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">{sub.notes}</div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <input
                              type="number"
                              max={a.maxMarks}
                              min={0}
                              placeholder="Marks"
                              value={gradeDraft[sub.id]?.marks ?? (sub.marks !== null ? String(sub.marks) : '')}
                              onChange={(e) =>
                                setGradeDraft({
                                  ...gradeDraft,
                                  [sub.id]: {
                                    marks: e.target.value,
                                    feedback: gradeDraft[sub.id]?.feedback ?? sub.feedback,
                                  },
                                })
                              }
                              className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Feedback..."
                              value={gradeDraft[sub.id]?.feedback ?? sub.feedback}
                              onChange={(e) =>
                                setGradeDraft({
                                  ...gradeDraft,
                                  [sub.id]: {
                                    marks: gradeDraft[sub.id]?.marks ?? String(sub.marks ?? ''),
                                    feedback: e.target.value,
                                  },
                                })
                              }
                              className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleGrade(a.id, sub.id)}
                              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                            >
                              Save Grade
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- EXAMS (Create Exam + Live Timer + Instant Grading & Attempts History) ---------------- */
export function ExamsView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [activeExamId, setActiveExamId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showBuilder, setShowBuilder] = useState(false);
  const [newExam, setNewExam] = useState({
    title: '',
    durationMins: '20',
    questionText: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIdx: '0',
  });

  const canManage = store.activeRole !== 'Student';
  const activeExam = store.exams.find((e) => e.id === activeExamId);

  useEffect(() => {
    if (!activeExamId || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExamId, secondsLeft]);

  const startExam = (ex: ExamItem) => {
    setAnswers({});
    setSecondsLeft(ex.durationMins * 60);
    setActiveExamId(ex.id);
  };

  const submitExam = () => {
    if (!activeExam) return;
    let correct = 0;
    activeExam.questions.forEach((q, idx) => {
      if (answers[idx] === q.answer) correct += 1;
    });
    const score = Math.round((correct / activeExam.questions.length) * activeExam.totalMarks);
    const percentage = Math.round((score / activeExam.totalMarks) * 100);
    const attempt: ExamAttempt = {
      id: 'att-' + Date.now(),
      studentName: store.activeUserName || 'Aarav Mehta',
      rollNo: 'LP-2025-101',
      date: '17 May 2025',
      score,
      totalMarks: activeExam.totalMarks,
      percentage,
      passed: score >= activeExam.passingMarks,
    };

    updateStore((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id === activeExam.id
          ? { ...ex, lastScore: score, attempts: [attempt, ...ex.attempts] }
          : ex
      ),
      notifications: [
        makeNotification(
          'Exam Completed',
          `${attempt.studentName} scored ${score}/${activeExam.totalMarks} (${percentage}%)`,
          'Exam'
        ),
        ...prev.notifications,
      ],
    }));
    setActiveExamId(null);
    setAnswers({});
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExam.title.trim() || !newExam.questionText.trim()) return;
    const created: ExamItem = {
      id: 'exm-' + Date.now(),
      title: newExam.title.trim(),
      durationMins: Number(newExam.durationMins) || 20,
      totalMarks: 10,
      passingMarks: 5,
      status: 'Available',
      lastScore: null,
      questions: [
        {
          q: newExam.questionText.trim(),
          options: [
            newExam.opt0 || 'Option A',
            newExam.opt1 || 'Option B',
            newExam.opt2 || 'Option C',
            newExam.opt3 || 'Option D',
          ],
          answer: Number(newExam.correctIdx) || 0,
        },
      ],
      attempts: [],
    };
    updateStore((prev) => ({
      ...prev,
      exams: [created, ...prev.exams],
      notifications: [
        makeNotification('New Exam Published', created.title, 'Exam'),
        ...prev.notifications,
      ],
    }));
    setNewExam({
      title: '',
      durationMins: '20',
      questionText: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      correctIdx: '0',
    });
    setShowBuilder(false);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" /> Exams &amp; Practical Assessments
          </h1>
          <p className="text-xs text-slate-500">
            MCQ &amp; practical accounting assessments with live timer, instant scoring &amp; attempt logs
          </p>
        </div>
        {canManage && !activeExam && (
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Create Exam
          </button>
        )}
      </div>

      {showBuilder && canManage && !activeExam && (
        <form
          onSubmit={handleCreateExam}
          className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Exam Title"
              value={newExam.title}
              onChange={(e) => setNewExam({ ...newExam, title: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              required
            />
            <input
              type="number"
              placeholder="Duration (Mins)"
              value={newExam.durationMins}
              onChange={(e) => setNewExam({ ...newExam, durationMins: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
          </div>
          <input
            type="text"
            placeholder="Question 1 Text..."
            value={newExam.questionText}
            onChange={(e) => setNewExam({ ...newExam, questionText: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            required
          />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <input
              type="text"
              placeholder="Option 1"
              value={newExam.opt0}
              onChange={(e) => setNewExam({ ...newExam, opt0: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
              required
            />
            <input
              type="text"
              placeholder="Option 2"
              value={newExam.opt1}
              onChange={(e) => setNewExam({ ...newExam, opt1: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
              required
            />
            <input
              type="text"
              placeholder="Option 3"
              value={newExam.opt2}
              onChange={(e) => setNewExam({ ...newExam, opt2: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              placeholder="Option 4"
              value={newExam.opt3}
              onChange={(e) => setNewExam({ ...newExam, opt3: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
            />
            <select
              value={newExam.correctIdx}
              onChange={(e) => setNewExam({ ...newExam, correctIdx: e.target.value })}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs"
            >
              <option value="0">Answer: Opt 1</option>
              <option value="1">Answer: Opt 2</option>
              <option value="2">Answer: Opt 3</option>
              <option value="3">Answer: Opt 4</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Publish Exam
          </button>
        </form>
      )}

      {activeExam ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-800">{activeExam.title}</h2>
              <p className="text-xs text-slate-500">
                {activeExam.questions.length} Questions • {activeExam.totalMarks} Marks (Pass:{' '}
                {activeExam.passingMarks})
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-mono text-xs font-bold text-amber-700">
              <Clock className="h-3.5 w-3.5" /> {mins}:{secs}
            </span>
          </div>

          <div className="space-y-4">
            {activeExam.questions.map((item, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-800 mb-2.5">
                  Q{idx + 1}. {item.q}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, optIdx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [idx]: optIdx })}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                        answers[idx] === optIdx
                          ? 'border-blue-600 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setActiveExamId(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitExam}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Submit &amp; Grade
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {store.exams.map((ex) => (
            <div key={ex.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{ex.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {ex.durationMins} mins • {ex.questions.length} Questions • Total Marks: {ex.totalMarks}
                  </p>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStore((prev) => ({
                        ...prev,
                        exams: prev.exams.filter((x) => x.id !== ex.id),
                      }))
                    }
                    className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-emerald-700">
                  {ex.lastScore !== null
                    ? `Last Score: ${ex.lastScore} / ${ex.totalMarks}`
                    : 'Not attempted yet'}
                </span>
                <button
                  type="button"
                  onClick={() => startExam(ex)}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {ex.lastScore !== null ? 'Retake Exam' : 'Start Exam'}
                </button>
              </div>

              {ex.attempts.length > 0 && (
                <div className="border-t border-slate-100 pt-2.5 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-400">Recent Results</div>
                  {ex.attempts.slice(0, 3).map((att) => (
                    <div key={att.id} className="flex justify-between text-[11px] text-slate-600">
                      <span>
                        {att.studentName} ({att.date})
                      </span>
                      <span className={`font-bold ${att.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {att.score}/{att.totalMarks} ({att.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- STUDENTS (Enrollment, Course Access, Progress & Performance Reports) ---------------- */
export function StudentsView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    batch: 'Morning Batch A',
    course: store.courses[0]?.title || 'Complete Practical Accounting',
  });

  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const stu = {
      id: 'stu-' + Date.now(),
      rollNo: `LP-2025-${101 + store.students.length}`,
      name: form.name.trim(),
      email: form.email.trim() || 'student@learnpractice.in',
      batch: form.batch,
      course: form.course,
      enrolledCourseIds: [store.courses[0]?.id || 'crs-1'],
      progress: 10,
      score: '—',
      status: 'Active' as const,
    };
    updateStore((prev) => ({
      ...prev,
      students: [stu, ...prev.students],
      notifications: [
        makeNotification('New Student Enrolled', `${stu.name} (${stu.rollNo}) joined ${stu.batch}`, 'System'),
        ...prev.notifications,
      ],
    }));
    setForm({ name: '', email: '', batch: 'Morning Batch A', course: store.courses[0]?.title || '' });
    setShowForm(false);
  };

  const q = search.trim().toLowerCase();
  const filtered = store.students.filter((s) => {
    if (batchFilter !== 'All' && s.batch !== batchFilter) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 animate-view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-5 w-5 text-amber-500" /> Students &amp; Performance Reports
          </h1>
          <p className="text-xs text-slate-500">
            Enroll students, manage course access permissions, and export batch performance reports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToExcelHtml(
                'student-performance-report.xls',
                'Learn & Practice — Student Performance Report',
                ['Roll No', 'Name', 'Email', 'Batch', 'Primary Course', 'Progress %', 'Score', 'Status'],
                filtered.map((s) => [
                  s.rollNo,
                  s.name,
                  s.email,
                  s.batch,
                  s.course,
                  s.progress,
                  s.score,
                  s.status,
                ])
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export Report
          </button>
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Close' : 'Enroll Student'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {showForm && (
          <form
            onSubmit={addStudent}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 animate-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Enroll New Student</h2>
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
                placeholder="Student Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                required
              />
              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <select
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <option>Morning Batch A</option>
                <option>Evening Batch B</option>
                <option>Online Zoom Batch</option>
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Enroll Student
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search student or roll no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            >
              <option value="All">All Batches</option>
              <option>Morning Batch A</option>
              <option>Evening Batch B</option>
              <option>Online Zoom Batch</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="py-2 pr-3">Roll No</th>
                  <th className="py-2 px-2">Student</th>
                  <th className="py-2 px-2">Email</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-mono text-[11px] font-semibold text-slate-600">
                      {s.rollNo}
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-800">{s.name}</div>
                      <div className="text-[11px] text-slate-400">{s.batch}</div>
                    </td>
                    <td className="py-2.5 px-2 text-slate-500">{s.email}</td>
                    <td className="py-2.5 px-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          updateStore((prev) => ({
                            ...prev,
                            students: prev.students.filter((x) => x.id !== s.id),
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
      </div>
    </div>
  );
}

/* ---------------- CERTIFICATES (Issue, Preview, Print & Download) ---------------- */
export function CertificatesView({ store, updateStore }: { store: ErpLmsStore; updateStore: StoreUpdater }) {
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [studentName, setStudentName] = useState(store.students[0]?.name || '');
  const [course, setCourse] = useState(store.courses[0]?.title || '');
  const [grade, setGrade] = useState('A+ (Distinction)');
  const canIssue = store.activeRole !== 'Student';

  const issueCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName) return;
    const cert: CertificateRecord = {
      id: 'cert-' + Date.now(),
      certNo: `CERT-LP-2025-0${891 + store.certificates.length}`,
      studentName,
      course,
      issueDate: '2025-05-17',
      grade,
    };
    updateStore((prev) => ({
      ...prev,
      certificates: [cert, ...prev.certificates],
      notifications: [
        makeNotification('Certificate Issued', `${cert.studentName} — ${cert.course}`, 'System'),
        ...prev.notifications,
      ],
    }));
    setSelectedCert(cert);
  };

  const downloadCertificate = (cert: CertificateRecord) => {
    const html = `<!doctype html><html><head><meta charset="UTF-8"/><title>${cert.certNo}</title></head>
    <body style="font-family:Georgia,serif;padding:48px;text-align:center;border:10px double #d97706;margin:24px;">
      <div style="font-size:13px;letter-spacing:3px;color:#b45309;font-weight:bold;">LEARN & PRACTICE – ERP + LMS INSTITUTE</div>
      <h1 style="font-size:34px;margin:18px 0;color:#0f172a;">Certificate of Completion</h1>
      <p style="color:#64748b;">This is proudly presented to</p>
      <h2 style="font-size:28px;color:#1d4ed8;margin:8px 0;">${cert.studentName}</h2>
      <p style="color:#334155;font-size:15px;">for successfully completing practical accounting training in<br/><strong>${cert.course}</strong> with Grade <strong>${cert.grade}</strong>.</p>
      <p style="margin-top:32px;font-size:12px;color:#64748b;">Certificate ID: ${cert.certNo} &nbsp;|&nbsp; Issued: ${cert.issueDate}</p>
    </body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certNo}-${cert.studentName.toLowerCase().replace(/\s+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" /> Certificates
        </h1>
        <p className="text-xs text-slate-500">
          Generate, preview, print, and download verifiable course completion certificates
        </p>
      </div>

      {canIssue && (
        <form
          onSubmit={issueCert}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Student</label>
            <select
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              {store.students.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.rollNo})
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Course</label>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              {store.courses.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="w-40">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Grade</label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Issue Certificate
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {store.certificates.map((cert) => (
          <div key={cert.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-[11px] font-mono text-slate-400">{cert.certNo}</div>
            <h3 className="mt-1 text-sm font-bold text-slate-800">{cert.studentName}</h3>
            <p className="mt-1 text-xs text-slate-500">{cert.course}</p>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-semibold text-emerald-700">{cert.grade}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => downloadCertificate(cert)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCert(cert)}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Preview
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedCert && (
        <div className="rounded-2xl border-4 border-double border-amber-300 bg-gradient-to-br from-white to-amber-50/40 p-8 text-center shadow-lg">
          <div className="text-xs font-bold uppercase tracking-widest text-amber-600">
            Learn &amp; Practice — ERP + LMS Institute
          </div>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Certificate of Completion</h2>
          <p className="mt-3 text-xs text-slate-500">This is proudly presented to</p>
          <div className="mt-1 text-xl font-bold text-blue-700">{selectedCert.studentName}</div>
          <p className="mt-2 text-xs text-slate-600">
            for successfully completing practical training in{' '}
            <strong>{selectedCert.course}</strong> with Grade <strong>{selectedCert.grade}</strong>.
          </p>
          <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-slate-500">
            <span>Certificate ID: {selectedCert.certNo}</span>
            <span>Issued: {selectedCert.issueDate}</span>
          </div>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => downloadCertificate(selectedCert)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={() => setSelectedCert(null)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

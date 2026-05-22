import { create } from 'zustand';
import type { Assignment, JobEvent, QuestionTypeConfig } from './types';

export interface AssignmentDraft {
  title: string;
  subject: string;
  grade: string;
  schoolName: string;
  dueDate: string;
  duration: string;
  questionTypes: QuestionTypeConfig[];
  additionalInstructions: string;
  file: File | null;
}

const emptyDraft = (): AssignmentDraft => ({
  title: '',
  subject: '',
  grade: '',
  schoolName: 'Delhi Public School',
  dueDate: '',
  duration: '60 minutes',
  questionTypes: [
    { type: 'Multiple Choice Questions', count: 4, marks: 1 },
  ],
  additionalInstructions: '',
  file: null,
});

export type JobPhase = 'idle' | 'queued' | 'processing' | 'completed' | 'failed';

interface JobState {
  assignmentId: string | null;
  phase: JobPhase;
  message: string;
  progress: number;
  paperId: string | null;
}

interface Store {
  // Assignments cache
  assignments: Assignment[];
  setAssignments: (a: Assignment[]) => void;
  upsertAssignment: (a: Assignment) => void;
  removeAssignment: (id: string) => void;

  // Draft form state
  draft: AssignmentDraft;
  setDraft: (patch: Partial<AssignmentDraft>) => void;
  setQuestionTypes: (qts: QuestionTypeConfig[]) => void;
  resetDraft: () => void;

  // Job tracking (single active job at a time is fine for this app)
  job: JobState;
  setJobPhase: (phase: JobPhase) => void;
  applyJobEvent: (phase: JobPhase, ev: JobEvent) => void;
  resetJob: () => void;

  // Mobile drawer
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

export const useStore = create<Store>((set) => ({
  assignments: [],
  setAssignments: (a) => set({ assignments: a }),
  upsertAssignment: (a) =>
    set((s) => {
      const idx = s.assignments.findIndex((x) => x._id === a._id);
      if (idx === -1) return { assignments: [a, ...s.assignments] };
      const next = s.assignments.slice();
      next[idx] = a;
      return { assignments: next };
    }),
  removeAssignment: (id) =>
    set((s) => ({ assignments: s.assignments.filter((x) => x._id !== id) })),

  draft: emptyDraft(),
  setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  setQuestionTypes: (qts) => set((s) => ({ draft: { ...s.draft, questionTypes: qts } })),
  resetDraft: () => set({ draft: emptyDraft() }),

  job: { assignmentId: null, phase: 'idle', message: '', progress: 0, paperId: null },
  setJobPhase: (phase) => set((s) => ({ job: { ...s.job, phase } })),
  applyJobEvent: (phase, ev) =>
    set(() => ({
      job: {
        assignmentId: ev.assignmentId,
        phase,
        message: ev.message,
        progress: ev.progress ?? (phase === 'completed' ? 100 : 0),
        paperId: ev.paperId ?? null,
      },
    })),
  resetJob: () =>
    set({ job: { assignmentId: null, phase: 'idle', message: '', progress: 0, paperId: null } }),

  mobileNavOpen: false,
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
}));

export const totalsFromDraft = (qts: QuestionTypeConfig[]) => {
  const totalQuestions = qts.reduce((sum, q) => sum + (Number.isFinite(q.count) ? q.count : 0), 0);
  const totalMarks = qts.reduce((sum, q) => sum + (Number.isFinite(q.count * q.marks) ? q.count * q.marks : 0), 0);
  return { totalQuestions, totalMarks };
};

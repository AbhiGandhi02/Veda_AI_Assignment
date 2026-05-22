import type { Assignment, CreateAssignmentPayload, QuestionPaper } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
}

async function unwrap<T>(res: Response): Promise<T> {
  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.success) {
    const msg = json.errors?.map((e) => `${e.field}: ${e.message}`).join('; ') || json.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json.data as T;
}

export const api = {
  async listAssignments(): Promise<Assignment[]> {
    const res = await fetch(`${API_URL}/api/assignments`, { cache: 'no-store' });
    return unwrap<Assignment[]>(res);
  },

  async getAssignment(id: string): Promise<Assignment> {
    const res = await fetch(`${API_URL}/api/assignments/${id}`, { cache: 'no-store' });
    return unwrap<Assignment>(res);
  },

  async createAssignment(payload: CreateAssignmentPayload): Promise<{ assignmentId: string; jobId: string }> {
    const form = new FormData();
    form.append('title', payload.title);
    form.append('subject', payload.subject);
    form.append('grade', payload.grade);
    form.append('schoolName', payload.schoolName);
    form.append('dueDate', payload.dueDate);
    form.append('duration', payload.duration);
    form.append('questionTypes', JSON.stringify(payload.questionTypes));
    form.append('totalQuestions', String(payload.totalQuestions));
    form.append('totalMarks', String(payload.totalMarks));
    form.append('additionalInstructions', payload.additionalInstructions || '');
    if (payload.file) form.append('file', payload.file);

    const res = await fetch(`${API_URL}/api/assignments`, { method: 'POST', body: form });
    return unwrap<{ assignmentId: string; jobId: string }>(res);
  },

  async getQuestionPaper(assignmentId: string): Promise<QuestionPaper> {
    const res = await fetch(`${API_URL}/api/assignments/${assignmentId}/paper`, { cache: 'no-store' });
    return unwrap<QuestionPaper>(res);
  },

  async regenerate(assignmentId: string): Promise<{ jobId: string }> {
    const res = await fetch(`${API_URL}/api/assignments/${assignmentId}/regenerate`, { method: 'POST' });
    return unwrap<{ jobId: string }>(res);
  },

  async deleteAssignment(id: string): Promise<void> {
    const res = await fetch(`${API_URL}/api/assignments/${id}`, { method: 'DELETE' });
    await unwrap<unknown>(res);
  },
};

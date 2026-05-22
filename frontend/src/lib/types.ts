export type Difficulty = 'easy' | 'medium' | 'hard';
export type AssignmentStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface QuestionTypeConfig {
  type: string;
  count: number;
  marks: number;
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  grade: string;
  schoolName: string;
  dueDate: string;
  duration: string;
  questionTypes: QuestionTypeConfig[];
  totalQuestions: number;
  totalMarks: number;
  additionalInstructions: string;
  fileUrl?: string;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  questionNumber: number;
  text: string;
  type: string;
  difficulty: Difficulty;
  marks: number;
  options?: string[];
}

export interface Section {
  title: string;
  sectionLabel: string;
  instruction: string;
  questionType: string;
  marksPerQuestion: number;
  questions: Question[];
}

export interface AnswerKeyItem {
  questionNumber: number;
  answer: string;
}

export interface QuestionPaper {
  _id: string;
  assignmentId: string;
  schoolName: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  generalInstructions: string;
  sections: Section[];
  answerKey: AnswerKeyItem[];
  generatedAt: string;
}

export interface CreateAssignmentPayload {
  title: string;
  subject: string;
  grade: string;
  schoolName: string;
  dueDate: string;
  duration: string;
  questionTypes: QuestionTypeConfig[];
  totalQuestions: number;
  totalMarks: number;
  additionalInstructions?: string;
  file?: File | null;
}

export interface JobEvent {
  assignmentId: string;
  message: string;
  progress?: number;
  paperId?: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
export type AssignmentStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface QuestionTypeConfig {
  type: string;
  count: number;
  marks: number;
}

export interface IAssignment {
  _id?: unknown;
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
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IQuestion {
  questionNumber: number;
  text: string;
  type: string;
  difficulty: Difficulty;
  marks: number;
  options?: string[];
}

export interface ISection {
  title: string;
  sectionLabel: string;
  instruction: string;
  questionType: string;
  marksPerQuestion: number;
  questions: IQuestion[];
}

export interface IQuestionPaper {
  _id?: unknown;
  assignmentId: string;
  schoolName: string;
  subject: string;
  grade: string;
  duration: string;
  totalMarks: number;
  generalInstructions: string;
  sections: ISection[];
  answerKey: IAnswerKeyItem[];
  generatedAt?: Date;
}

export interface IAnswerKeyItem {
  questionNumber: number;
  answer: string;
}

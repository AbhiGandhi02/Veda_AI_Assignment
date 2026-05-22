import mongoose, { Schema, Document } from 'mongoose';
import { IQuestionPaper, ISection, IQuestion, IAnswerKeyItem } from '../types';

export interface QuestionPaperDocument extends Omit<IQuestionPaper, '_id'>, Document {}

const QuestionSchema = new Schema<IQuestion>(
  {
    questionNumber: { type: Number, required: true },
    text: { type: String, required: true },
    type: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    marks: { type: Number, required: true },
    options: { type: [String] },
  },
  { _id: false }
);

const SectionSchema = new Schema<ISection>(
  {
    title: { type: String, required: true },
    sectionLabel: { type: String, required: true },
    instruction: { type: String, required: true },
    questionType: { type: String, required: true },
    marksPerQuestion: { type: Number, required: true },
    questions: { type: [QuestionSchema], required: true },
  },
  { _id: false }
);

const AnswerKeyItemSchema = new Schema<IAnswerKeyItem>(
  {
    questionNumber: { type: Number, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const QuestionPaperSchema = new Schema<QuestionPaperDocument>(
  {
    assignmentId: {
      type: String,
      required: true,
      ref: 'Assignment',
      index: true,
    },
    schoolName: { type: String, required: true },
    subject: { type: String, required: true },
    grade: { type: String, required: true },
    duration: { type: String, required: true },
    totalMarks: { type: Number, required: true },
    generalInstructions: { type: String, default: 'All questions are compulsory unless stated otherwise.' },
    sections: { type: [SectionSchema], required: true },
    answerKey: { type: [AnswerKeyItemSchema], default: [] },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const QuestionPaper = mongoose.model<QuestionPaperDocument>('QuestionPaper', QuestionPaperSchema);

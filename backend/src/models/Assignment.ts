import mongoose, { Schema, Document } from 'mongoose';
import { IAssignment, AssignmentStatus, QuestionTypeConfig } from '../types';

export interface AssignmentDocument extends Omit<IAssignment, '_id'>, Document {}

const QuestionTypeConfigSchema = new Schema<QuestionTypeConfig>(
  {
    type: { type: String, required: true },
    count: { type: Number, required: true, min: 1 },
    marks: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const AssignmentSchema = new Schema<AssignmentDocument>(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    grade: { type: String, required: true, trim: true },
    schoolName: { type: String, required: true, trim: true },
    dueDate: { type: String, required: true },
    duration: { type: String, required: true },
    questionTypes: { type: [QuestionTypeConfigSchema], required: true },
    totalQuestions: { type: Number, required: true, min: 1 },
    totalMarks: { type: Number, required: true, min: 1 },
    additionalInstructions: { type: String, default: '' },
    fileUrl: { type: String },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'] as AssignmentStatus[],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export const Assignment = mongoose.model<AssignmentDocument>('Assignment', AssignmentSchema);

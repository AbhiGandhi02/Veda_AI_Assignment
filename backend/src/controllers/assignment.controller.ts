import { Request, Response } from 'express';
import { Assignment } from '../models/Assignment';
import { QuestionPaper } from '../models/QuestionPaper';
import { questionQueue } from '../queues/questionQueue';
import { redis } from '../config/redis';
import { z } from 'zod';

// Validation schema (coerces — multipart sends everything as strings).
const QuestionTypeSchema = z.object({
  type: z.string().min(1, 'Question type is required'),
  count: z.coerce.number().int().min(1, 'Count must be at least 1'),
  marks: z.coerce.number().int().min(1, 'Marks must be at least 1'),
});

const CreateAssignmentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subject: z.string().min(1, 'Subject is required'),
  grade: z.string().min(1, 'Grade is required'),
  schoolName: z.string().min(1, 'School name is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  duration: z.string().min(1, 'Duration is required'),
  questionTypes: z.array(QuestionTypeSchema).min(1, 'At least one question type is required'),
  totalQuestions: z.coerce.number().int().min(1, 'Total questions must be at least 1'),
  totalMarks: z.coerce.number().int().min(1, 'Total marks must be at least 1'),
  additionalInstructions: z.string().optional().default(''),
});

export const createAssignment = async (req: Request, res: Response): Promise<void> => {
  try {
    // questionTypes arrives as a JSON-encoded string in multipart/form-data; normalise first.
    const body = { ...req.body };
    if (typeof body.questionTypes === 'string') {
      try {
        body.questionTypes = JSON.parse(body.questionTypes);
      } catch {
        res.status(400).json({ success: false, errors: [{ field: 'questionTypes', message: 'Must be a JSON array' }] });
        return;
      }
    }

    const validated = CreateAssignmentSchema.parse(body);

    // Handle file upload
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    // Create assignment in MongoDB
    const assignment = new Assignment({
      ...validated,
      fileUrl,
      status: 'pending',
    });
    await assignment.save();

    // Add job to BullMQ queue
    const job = await questionQueue.add(
      'generate-questions',
      { assignmentId: assignment._id.toString() },
      { jobId: `gen-${assignment._id}` }
    );

    console.log(`📋 Assignment created: ${assignment._id}, Job: ${job.id}`);

    res.status(201).json({
      success: true,
      data: {
        assignmentId: assignment._id,
        jobId: job.id,
        status: 'pending',
        message: 'Assignment created. Question generation has been queued.',
      },
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        errors: error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
      return;
    }
    console.error('Error creating assignment:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAssignment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id);

    if (!assignment) {
      res.status(404).json({ success: false, message: 'Assignment not found' });
      return;
    }

    res.json({ success: true, data: assignment });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getAssignments = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getQuestionPaper = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    // Check Redis cache first
    const cached = await redis.get(`paper:${id}`);
    if (cached) {
      console.log('📦 Serving question paper from Redis cache');
      res.json({ success: true, data: JSON.parse(cached), fromCache: true });
      return;
    }

    // Fallback to MongoDB
    const paper = await QuestionPaper.findOne({ assignmentId: id });

    if (!paper) {
      res.status(404).json({ success: false, message: 'Question paper not found' });
      return;
    }

    // Cache for next time
    await redis.setex(`paper:${id}`, 3600, JSON.stringify(paper.toObject()));

    res.json({ success: true, data: paper, fromCache: false });
  } catch (error) {
    console.error('Error fetching question paper:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const regenerateQuestionPaper = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id);

    if (!assignment) {
      res.status(404).json({ success: false, message: 'Assignment not found' });
      return;
    }

    // Delete existing paper
    await QuestionPaper.deleteMany({ assignmentId: id });
    await redis.del(`paper:${id}`);

    // Reset status and re-enqueue
    assignment.status = 'pending';
    await assignment.save();

    const job = await questionQueue.add(
      'generate-questions',
      { assignmentId: id },
      { jobId: `regen-${id}-${Date.now()}` }
    );

    res.json({
      success: true,
      data: {
        assignmentId: id,
        jobId: job.id,
        status: 'pending',
        message: 'Regeneration queued.',
      },
    });
  } catch (error) {
    console.error('Error regenerating:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteAssignment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await Assignment.findByIdAndDelete(id);
    await QuestionPaper.deleteMany({ assignmentId: id });
    await redis.del(`paper:${id}`);
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

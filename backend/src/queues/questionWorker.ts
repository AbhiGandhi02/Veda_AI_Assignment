import { Worker, Job } from 'bullmq';
import { env } from '../config/env';
import { Assignment } from '../models/Assignment';
import { QuestionPaper } from '../models/QuestionPaper';
import { buildPrompt } from '../services/prompt.service';
import { generateWithGemini } from '../services/ai.service';
import { extractTextFromUpload } from '../services/fileExtractor.service';
import { redis } from '../config/redis';
import { getIO } from '../websocket/socket';

export function startWorker() {
  const worker = new Worker(
    'question-generation',
    async (job: Job) => {
      const { assignmentId } = job.data;
      console.log(`🔄 Processing job ${job.id} for assignment ${assignmentId}`);

      try {
        // 1. Fetch assignment from MongoDB
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
          throw new Error(`Assignment ${assignmentId} not found`);
        }

        // 2. Update status to processing
        assignment.status = 'processing';
        await assignment.save();

        // Notify frontend via WebSocket
        const io = getIO();
        io.to(assignmentId).emit('job:started', {
          assignmentId,
          message: 'Generation started...',
        });

        // 3. Extract source material from uploaded file (if any)
        let sourceMaterial = '';
        if (assignment.fileUrl) {
          io.to(assignmentId).emit('job:progress', {
            assignmentId,
            message: 'Reading uploaded material...',
            progress: 20,
          });
          sourceMaterial = await extractTextFromUpload(assignment.fileUrl);
          if (sourceMaterial) {
            console.log(`📄 Extracted ${sourceMaterial.length} chars from upload`);
          }
        }

        // 4. Build structured prompt
        const prompt = buildPrompt(assignment.toObject(), sourceMaterial);

        // 5. Progress update
        io.to(assignmentId).emit('job:progress', {
          assignmentId,
          message: 'Generating questions with AI...',
          progress: 50,
        });

        // 5. Call Gemini AI
        const aiResponse = await generateWithGemini(prompt);

        // 6. Progress update
        io.to(assignmentId).emit('job:progress', {
          assignmentId,
          message: 'Processing and saving results...',
          progress: 80,
        });

        // 7. Create QuestionPaper document
        const questionPaper = new QuestionPaper({
          assignmentId: assignmentId,
          schoolName: assignment.schoolName,
          subject: assignment.subject,
          grade: assignment.grade,
          duration: assignment.duration,
          totalMarks: assignment.totalMarks,
          generalInstructions: aiResponse.generalInstructions || 'All questions are compulsory unless stated otherwise.',
          sections: aiResponse.sections,
          answerKey: aiResponse.answerKey || [],
        });

        await questionPaper.save();

        // 8. Update assignment status
        assignment.status = 'completed';
        await assignment.save();

        // 9. Cache the result in Redis (TTL: 1 hour)
        await redis.setex(
          `paper:${assignmentId}`,
          3600,
          JSON.stringify(questionPaper.toObject())
        );

        // 10. Notify frontend
        io.to(assignmentId).emit('job:completed', {
          assignmentId,
          paperId: questionPaper._id,
          message: 'Question paper generated successfully!',
        });

        console.log(`✅ Job ${job.id} completed successfully`);
        return { paperId: questionPaper._id };
      } catch (error: any) {
        console.error(`❌ Job ${job.id} failed:`, error.message);

        // Update assignment status to failed
        await Assignment.findByIdAndUpdate(assignmentId, { status: 'failed' });

        // Notify frontend
        const io = getIO();
        io.to(assignmentId).emit('job:failed', {
          assignmentId,
          message: `Generation failed: ${error.message}`,
        });

        throw error;
      }
    },
    {
      connection: {
        url: env.REDIS_URL,
      },
      concurrency: 2,
    }
  );

  worker.on('completed', (job) => {
    console.log(`✅ Worker: Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`❌ Worker: Job ${job?.id} failed:`, err.message);
  });

  console.log('👷 BullMQ Worker started, listening for jobs...');
  return worker;
}

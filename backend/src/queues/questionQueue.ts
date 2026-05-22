import { Queue } from 'bullmq';
import { env } from '../config/env';

export const questionQueue = new Queue('question-generation', {
  connection: {
    url: env.REDIS_URL,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
    },
    removeOnFail: {
      count: 50,
    },
  },
});

console.log('📋 BullMQ question-generation queue initialized');

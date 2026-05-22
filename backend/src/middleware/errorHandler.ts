import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('❌ Unhandled error:', err);

  if (err.name === 'MulterError') {
    res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE' ? 'File size exceeds 10MB limit' : err.message,
    });
    return;
  }

  if (err.message?.includes('Only PDF')) {
    res.status(400).json({ success: false, message: err.message });
    return;
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

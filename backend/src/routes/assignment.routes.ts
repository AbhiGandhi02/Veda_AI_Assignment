import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import {
  createAssignment,
  getAssignment,
  getAssignments,
  getQuestionPaper,
  regenerateQuestionPaper,
  deleteAssignment,
} from '../controllers/assignment.controller';

const router = Router();

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.txt', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, TXT, PNG, JPG files are allowed'));
    }
  },
});

// Routes
router.post('/', upload.single('file'), createAssignment);
router.get('/', getAssignments);
router.get('/:id', getAssignment);
router.get('/:id/paper', getQuestionPaper);
router.post('/:id/regenerate', regenerateQuestionPaper);
router.delete('/:id', deleteAssignment);

export default router;

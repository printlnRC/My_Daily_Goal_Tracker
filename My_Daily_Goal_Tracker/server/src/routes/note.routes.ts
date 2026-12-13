import { Router } from 'express';
import { noteController } from '../controllers/note.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, noteController.getNotes);
router.post('/', authenticateToken, noteController.createNote);

export default router;  
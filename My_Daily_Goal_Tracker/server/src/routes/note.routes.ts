import { Router } from 'express';
import { noteController } from '../controllers/note.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, noteController.getNotes);
router.post('/', authenticateToken, noteController.createNote);
router.patch('/:id', authenticateToken, noteController.updateNote);
router.delete('/:id', authenticateToken, noteController.deleteNote);

export default router;  
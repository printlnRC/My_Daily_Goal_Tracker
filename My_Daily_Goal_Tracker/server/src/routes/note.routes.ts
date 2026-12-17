import { Router } from 'express';
import { noteController } from '../controllers/note.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateBody, validateParams } from '../middlewares/validate.middleware.js';
import { noteContentSchema, noteIdParamsSchema } from '../schemas/note.schemas.js';

const router = Router();

router.get('/', authenticateToken, noteController.getNotes);
router.post('/', authenticateToken, validateBody(noteContentSchema), noteController.createNote);
router.patch(
  '/:id',
  authenticateToken,
  validateParams(noteIdParamsSchema),
  validateBody(noteContentSchema),
  noteController.updateNote,
);
router.delete('/:id', authenticateToken, validateParams(noteIdParamsSchema), noteController.deleteNote);

export default router;  
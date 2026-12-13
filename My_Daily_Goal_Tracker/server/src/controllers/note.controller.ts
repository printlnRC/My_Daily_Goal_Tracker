import { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { noteService } from '../services/note.service.js';

export const noteController = {
  async getNotes(req: AuthRequest, res: Response) {
    if (!req.userId) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    try {
      const notes = await noteService.getNotesByUserId(req.userId);
      return res.status(200).json(notes);
    } catch (error) {
      console.error('Erreur lors de la récupération des notes :', error);
      return res.status(500).json({ error: 'Erreur lors de la récupération des notes.' });
    }
  },
};
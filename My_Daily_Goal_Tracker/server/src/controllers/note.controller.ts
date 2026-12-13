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

  async createNote(req: AuthRequest, res: Response) {
    if (!req.userId) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    const { name, text } = req.body as { name?: unknown; text?: unknown };
    if (typeof name !== 'string' || typeof text !== 'string') {
      return res.status(400).json({ error: 'Le titre et le contenu sont obligatoires.' });
    }

    const trimmedName = name.trim();
    const trimmedText = text.trim();
    if (!trimmedName || trimmedName.length > 120 || !trimmedText || trimmedText.length > 10000) {
      return res.status(400).json({ error: 'Titre ou contenu invalide.' });
    }

    try {
      const note = await noteService.createNote(trimmedName, trimmedText, req.userId);
      return res.status(201).json(note);
    } catch (error) {
      console.error('Erreur lors de la création de la note :', error);
      return res.status(500).json({ error: 'Erreur lors de la création de la note.' });
    }
  },
};
import { Request, Response } from 'express';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { NoteNotFoundError, noteService } from '../services/note.service.js';

function parseNoteContent(body: unknown): { name: string; text: string } | null {
  if (!body || typeof body !== 'object') return null;

  const { name, text } = body as { name?: unknown; text?: unknown };
  if (typeof name !== 'string' || typeof text !== 'string') return null;

  const trimmedName = name.trim();
  const trimmedText = text.trim();
  if (!trimmedName || trimmedName.length > 120 || !trimmedText || trimmedText.length > 10000) {
    return null;
  }

  return { name: trimmedName, text: trimmedText };
}

function parseNoteId(param: string | string[]): number | null {
  const id = Number(Array.isArray(param) ? param[0] : param);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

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

    const content = parseNoteContent(req.body);
    if (!content) {
      return res.status(400).json({ error: 'Titre ou contenu invalide.' });
    }

    try {
      const note = await noteService.createNote(content.name, content.text, req.userId);
      return res.status(201).json(note);
    } catch (error) {
      console.error('Erreur lors de la création de la note :', error);
      return res.status(500).json({ error: 'Erreur lors de la création de la note.' });
    }
  },

  async updateNote(req: AuthRequest, res: Response) {
    if (!req.userId) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    const id = parseNoteId(req.params.id);
    const content = parseNoteContent(req.body);
    if (id === null || !content) {
      return res.status(400).json({ error: 'Identifiant, titre ou contenu invalide.' });
    }

    try {
      const note = await noteService.updateNote(id, content.name, content.text, req.userId);
      return res.status(200).json(note);
    } catch (error) {
      if (error instanceof NoteNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
        return res.status(404).json({ error: 'Note non trouvée.' });
      }
      console.error('Erreur lors de la modification de la note :', error);
      return res.status(500).json({ error: 'Erreur lors de la modification de la note.' });
    }
  },

  async deleteNote(req: AuthRequest, res: Response) {
    if (!req.userId) {
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    const id = parseNoteId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: 'Identifiant invalide.' });
    }

    try {
      await noteService.deleteNote(id, req.userId);
      return res.status(204).send();
    } catch (error) {
      if (error instanceof NoteNotFoundError) {
        return res.status(404).json({ error: error.message });
      }
      console.error('Erreur lors de la suppression de la note :', error);
      return res.status(500).json({ error: 'Erreur lors de la suppression de la note.' });
    }
  },
};
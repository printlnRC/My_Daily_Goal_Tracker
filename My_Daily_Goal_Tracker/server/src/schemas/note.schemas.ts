/**
 * @file note.schemas.ts
 * @description Définit les règles de validation serveur des notes.
 * @author Sooz (Sam) et Copilot
 * @date 2026-12-17
 * @version 1.0.0
 * @license MIT
 */

import { z } from 'zod';

export const noteContentSchema = z.object({
  name: z.string().trim().min(1, 'Le titre est obligatoire.').max(120),
  text: z.string().trim().min(1, 'Le contenu est obligatoire.').max(10000),
}).strict();

export const noteIdParamsSchema = z.object({
  id: z.string()
    .regex(/^[1-9]\d*$/, 'Identifiant invalide.')
    .max(10, 'Identifiant invalide.')
    .refine((id) => Number(id) <= 2_147_483_647, 'Identifiant invalide.'),
});

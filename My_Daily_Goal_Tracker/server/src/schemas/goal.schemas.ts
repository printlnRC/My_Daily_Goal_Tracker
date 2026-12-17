/**
 * @file goal.schemas.ts
 * @description Définit les règles de validation serveur pour les objectifs.
 * @author Sooz (Sam) et Copilot
 * @date 2026-12-17
 * @version 1.0.0
 * @license MIT
 */

import { z } from 'zod';

const daySchema = z.enum([
  'LUNDI',
  'MARDI',
  'MERCREDI',
  'JEUDI',
  'VENDREDI',
  'SAMEDI',
  'DIMANCHE',
]);

const prioritySchema = z.enum(['Sigma', 'Indispensable', 'Cool']);

export const createGoalSchema = z.object({
  text: z.string().trim().min(2, 'Le titre doit contenir au moins 2 caractères').max(200),
  priority: prioritySchema,
  days: z.array(daySchema).min(1).max(7).optional(),
  day: daySchema.optional(),
}).strict().refine((goal) => Boolean(goal.days?.length || goal.day), {
  message: 'Sélectionnez au moins un jour valide.',
  path: ['days'],
});

export const toggleGoalSchema = z.object({
  completed: z.boolean(),
}).strict();

export const goalIdParamsSchema = z.object({
  id: z.string()
    .regex(/^[1-9]\d*$/, 'Identifiant invalide.')
    .max(10, 'Identifiant invalide.')
    .refine((id) => Number(id) <= 2_147_483_647, 'Identifiant invalide.'),
});

export const graphPriorityParamsSchema = z.object({
  priority: z.enum(['Tous', 'Sigma', 'Indispensable', 'Cool']),
});

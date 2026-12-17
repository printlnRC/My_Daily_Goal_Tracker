/**
 * @file auth.schemas.ts
 * @description Définit les règles serveur de validation des identifiants.
 * @author Sooz (Sam) et Copilot
 * @date 2026-12-17
 * @version 1.0.0
 * @license MIT
 */

import { z } from 'zod';

const emailSchema = z.string().trim().email('Email invalide').max(254, 'Email trop long');
const passwordSchema = z.string()
  .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
    message: 'Le mot de passe ne peut pas dépasser 72 octets.',
  });

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
}).strict();

export const loginSchema = registerSchema;

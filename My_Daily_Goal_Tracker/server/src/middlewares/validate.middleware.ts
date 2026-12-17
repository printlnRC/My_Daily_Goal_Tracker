/**
 * @file validate.middleware.ts
 * @description Valide et normalise le corps ou les paramètres d’une requête avec Zod.
 * @author Sooz (Sam) et Copilot
 * @date 2026-12-17
 * @version 1.0.0
 * @license MIT
 */

import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

type RequestPart = 'body' | 'params';

export function validateRequestPart(
  part: RequestPart,
  schema: ZodType,
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      return res.status(400).json({
        error: 'Requête invalide.',
        details: result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    if (part === 'body') {
      req.body = result.data;
    }

    return next();
  };
}

export const validateBody = (schema: ZodType): RequestHandler =>
  validateRequestPart('body', schema);

export const validateParams = (schema: ZodType): RequestHandler =>
  validateRequestPart('params', schema);

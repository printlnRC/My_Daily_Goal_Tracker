/**
 * @file error.middleware.ts
 * @description Convertit les erreurs Express en réponses JSON sans exposer de pile d’appels.
 * @author Sooz (Sam) et Copilot
 * @date 2026-12-17
 * @version 1.0.0
 * @license MIT
 */

import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error && typeof error === 'object' && 'status' in error
    && typeof error.status === 'number' && error.status >= 400 && error.status < 600
    ? error.status
    : 500;

  if (process.env.NODE_ENV === 'production') {
    console.error('Erreur API interne.');
  } else {
    console.error('Erreur API :', error);
  }

  return res.status(statusCode).json({
    error: process.env.NODE_ENV === 'production'
      ? statusCode === 500 ? 'Erreur interne du serveur.' : 'Requête invalide.'
      : error instanceof Error ? error.message : 'Erreur inconnue.',
  });
};

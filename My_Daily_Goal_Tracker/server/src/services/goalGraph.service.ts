/**
 * @file goalGraph.service.ts
 * @description Fournit les statistiques hebdomadaires des objectifs pour les graphiques.
 * @version 1.0
 * @author Sooz (Sam) et Copilot
 * @date 2026-11-26
 * @license MIT
 */

import prisma from '../lib/prisma.js';
import { getParisWeekStart } from '../lib/week.js';
import { ensureGoalOccurrencesForWeek } from './goalOccurrence.service.js';

async function getCurrentWeekStart(userId: number): Promise<Date> {
  const weekStart = getParisWeekStart();
  await ensureGoalOccurrencesForWeek(userId, weekStart);
  return weekStart;
}

export const goalGraphService = {
  async getNbGoalPerDay(userId: number) {
    const weekStart = await getCurrentWeekStart(userId);
    return prisma.goalOccurrence.groupBy({
      by: ['day'],
      where: { userId, weekStart },
      _count: { day: true },
    });
  },

  async getCompletedGoalsPerDay(userId: number) {
    const weekStart = await getCurrentWeekStart(userId);
    return prisma.goalOccurrence.groupBy({
      by: ['day'],
      where: { userId, weekStart, completed: true },
      _count: { day: true },
    });
  },

  async getNbGoalPerDayByPriority(priority: string, userId: number) {
    const weekStart = await getCurrentWeekStart(userId);
    return prisma.goalOccurrence.groupBy({
      by: ['day'],
      where: { userId, weekStart, priority },
      _count: { day: true },
    });
  },

  async getCompletedGoalsPerDayByPriority(priority: string, userId: number) {
    const weekStart = await getCurrentWeekStart(userId);
    return prisma.goalOccurrence.groupBy({
      by: ['day'],
      where: { userId, weekStart, completed: true, priority },
      _count: { day: true },
    });
  },
};

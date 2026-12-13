import prisma from '../lib/prisma.js';

export const noteService = {
    getNotesByUserId(userId: number) {
        return prisma.note.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    },
};
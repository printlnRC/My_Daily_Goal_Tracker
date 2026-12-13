import prisma from '../lib/prisma.js';

export const noteService = {
    getNotesByUserId(userId: number) {
        return prisma.note.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    },

    createNote(name: string, text: string, userId: number) {
        return prisma.note.create({
            data: { name, text, userId },
        });
    },
};
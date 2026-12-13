import prisma from '../lib/prisma.js';

export class NoteNotFoundError extends Error {
    constructor() {
        super('Note non trouvée.');
        this.name = 'NoteNotFoundError';
    }
}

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

    updateNote(id: number, name: string, text: string, userId: number) {
        return prisma.note.update({
            where: { id, userId },
            data: { name, text },
        });
    },

    async deleteNote(id: number, userId: number) {
        const result = await prisma.note.deleteMany({ where: { id, userId } });
        if (result.count === 0) throw new NoteNotFoundError();
    },
};
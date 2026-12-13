import { z } from 'zod';

export const gradeSheetEntrySchema = z.object({
  name: z.string().trim().min(1, 'Le titre est obligatoire.').max(120, 'Le titre est trop long.'),
  text: z.string().trim().min(1, 'Le contenu est obligatoire.').max(10000, 'Le contenu est trop long.'),
});
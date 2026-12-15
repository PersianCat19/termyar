import { z } from 'zod';

export const reportsQuerySchema = z.object({
  termId: z.string().min(1).optional(),
});

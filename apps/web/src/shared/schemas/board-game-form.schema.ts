import { BoardGameInputSchema } from '@hobbies-collection/shared';
import z from 'zod';
import { FormIdParamSchema } from '~/shared/schemas/form-id.schema';

export const BoardGameFormSchema = BoardGameInputSchema.extend({
  id: FormIdParamSchema,
  imagePath: z.union([z.string(), z.file()]).nullable().optional(),
  releaseYear: z.any(),
});

export type BoardGameFormValues = z.infer<typeof BoardGameFormSchema>;

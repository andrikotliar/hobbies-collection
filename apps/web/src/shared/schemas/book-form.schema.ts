import { BookInputSchema } from '@hobbies-collection/shared';
import z from 'zod';
import { FormIdParamSchema } from '~/shared/schemas/form-id.schema';

export const BookFormSchema = BookInputSchema.omit({ readingOrder: true }).extend({
  id: FormIdParamSchema,
  imagePath: z.union([z.string(), z.file()]).nullable().optional(),
  readingOrder: z.any(),
});

export type BookFormValues = z.infer<typeof BookFormSchema>;

import { NEW_ITEM_ID } from '@hobbies-collection/shared';
import type z from 'zod';
import type { BoardGameFormSchema } from '~/shared/schemas/board-game-form.schema';

export const getDefaultValues = (): z.infer<typeof BoardGameFormSchema> => ({
  id: NEW_ITEM_ID,
  title: '',
  releaseYear: new Date().getFullYear(),
  imagePath: null,
  rating: 1,
  creators: [],
});

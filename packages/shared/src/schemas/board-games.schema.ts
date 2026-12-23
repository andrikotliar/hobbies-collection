import { z } from 'zod';
import { buildListQueryParamsSchema } from '../helpers/build-list-query-params-schema.js';
import { PersonResponseSchema } from './people.schema.js';
import { getListResponseSchema } from '../helpers/get-list-response-schema.js';
import { getArrayFromQuery } from '../helpers/get-array-from-query.js';

export const BoardGameInputSchema = z.object({
  title: z.string(),
  baseGameId: z.number().nullable().optional(),
  releaseYear: z.coerce.number().min(2000),
  rating: z.number().min(1).max(3),
  imagePath: z.string().nullable().optional(),
  creators: z.array(z.number()),
});

export const BoardGameUpdateInputSchema = BoardGameInputSchema.partial();

export const BoardGameSchema = z.object({
  id: z.number(),
  title: z.string(),
  releaseYear: z.number(),
  rating: z.number(),
  imagePath: z.string().nullable(),
});

export const BoardGameResponseSchema = BoardGameSchema.extend({
  creators: z.array(PersonResponseSchema.pick({ id: true, name: true })),
  expansions: z.array(
    z.object({
      title: z.string(),
      imagePath: z.string().nullable(),
      releaseYear: z.number(),
    }),
  ),
});

export const EditableBoardGameResponseSchema = z.object({
  ...BoardGameSchema.shape,
  baseGameId: z.number().nullable(),
  creators: z.array(z.number()),
});

export const BoardGamesListResponseSchema = getListResponseSchema(
  z.array(
    BoardGameResponseSchema.pick({ id: true, title: true, imagePath: true }).extend({
      year: z.number(),
    }),
  ),
);

export const BoardGamesAdminListResponseSchema = getListResponseSchema(
  z.array(z.object({ id: z.number(), title: z.string(), baseGameId: z.number().nullable() })),
);

export const BoardGamesListQueryParamsSchema = buildListQueryParamsSchema(
  z
    .object({
      creatorIds: getArrayFromQuery(z.coerce.number()),
      releaseYear: z.coerce.number(),
      rating: z.coerce.number(),
    })
    .partial(),
);

export type BoardGameResponse = z.infer<typeof BoardGameResponseSchema>;
export type BoardGamesListResponse = z.infer<typeof BoardGamesListResponseSchema>;
export type BoardGameInput = z.infer<typeof BoardGameInputSchema>;
export type BoardGameUpdateInput = z.infer<typeof BoardGameUpdateInputSchema>;
export type BoardGamesListQueryParams = z.infer<typeof BoardGamesListQueryParamsSchema>;
export type EditableBoardGameResponse = z.infer<typeof EditableBoardGameResponseSchema>;
export type BoardGameAdminListResponse = z.infer<typeof BoardGamesAdminListResponseSchema>;

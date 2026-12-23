import {
  getSkipValue,
  PAGE_LIMITS,
  type BoardGameInput,
  type BoardGamesListQueryParams,
  type BoardGameUpdateInput,
  type SortingOrder,
} from '@hobbies-collection/shared';
import { and, eq, isNull, type SQL, asc, exists, inArray, or } from 'drizzle-orm';
import { boardGames, boardGamesCreators, type BoardGame } from '~/database/schema.js';
import { getDirectionFn } from '~/shared/helpers/get-direction-fn.js';
import { updateTableRelations } from '~/shared/helpers/update-table-relations.js';
import type { Deps } from '~/shared/types/deps.js';

export class BoardGamesRepository {
  constructor(private readonly deps: Deps<'db'>) {}

  private mapFilters(queries?: BoardGamesListQueryParams & { showExpansions: boolean }) {
    const filters: SQL[] = [];

    if (!queries?.showExpansions) {
      filters.push(isNull(boardGames.baseGameId));
    }

    if (queries?.creatorIds) {
      filters.push(
        exists(
          this.deps.db
            .select()
            .from(boardGamesCreators)
            .where(
              and(
                eq(boardGames.id, boardGamesCreators.boardGameId),
                inArray(boardGamesCreators.creatorId, queries.creatorIds),
              ),
            ),
        ),
      );
    }

    if (queries?.releaseYear) {
      filters.push(eq(boardGames.releaseYear, queries.releaseYear));
    }

    if (queries?.rating) {
      filters.push(eq(boardGames.rating, queries.rating));
    }

    return filters;
  }

  list(queries?: BoardGamesListQueryParams, shouldIncludeExpansions: boolean = false) {
    const sorting = this.mapSorting(queries?.orderKey, queries?.order);
    const filters = this.mapFilters({ ...queries, showExpansions: shouldIncludeExpansions });
    return this.deps.db
      .select({
        id: boardGames.id,
        title: boardGames.title,
        releaseYear: boardGames.releaseYear,
        imagePath: boardGames.imagePath,
        baseGameId: boardGames.baseGameId,
      })
      .from(boardGames)
      .where(and(...filters))
      .limit(PAGE_LIMITS.boardGames)
      .offset(getSkipValue('boardGames', queries?.pageIndex))
      .orderBy(sorting);
  }

  count(queries?: BoardGamesListQueryParams, shouldIncludeExpansions: boolean = false) {
    const filters = this.mapFilters({ ...queries, showExpansions: shouldIncludeExpansions });
    return this.deps.db.$count(boardGames, and(...filters));
  }

  get(id: number) {
    return this.deps.db.query.boardGames.findFirst({
      where: and(eq(boardGames.id, id), isNull(boardGames.baseGameId)),
      columns: {
        id: true,
        title: true,
        releaseYear: true,
        rating: true,
        imagePath: true,
      },
      with: {
        creators: {
          with: {
            creator: {
              columns: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  getExpansions(mainGameId: number) {
    return this.deps.db
      .select({
        id: boardGames.id,
        title: boardGames.title,
        releaseYear: boardGames.releaseYear,
        imagePath: boardGames.imagePath,
      })
      .from(boardGames)
      .where(eq(boardGames.baseGameId, mainGameId))
      .orderBy(asc(boardGames.releaseYear));
  }

  delete(id: number) {
    return this.deps.db
      .delete(boardGames)
      .where(or(eq(boardGames.id, id), eq(boardGames.baseGameId, id)));
  }

  create(input: BoardGameInput) {
    return this.deps.db.transaction(async (tr) => {
      const { creators, ...boardGameInput } = input;
      const [newBoardGame] = await tr.insert(boardGames).values(boardGameInput).returning();

      if (creators.length) {
        await tr.insert(boardGamesCreators).values(
          creators.map((creatorId) => ({
            creatorId,
            boardGameId: newBoardGame.id,
          })),
        );
      }

      return newBoardGame;
    });
  }

  update(boardGameId: number, input: BoardGameUpdateInput) {
    return this.deps.db.transaction(async (transaction) => {
      const { creators, ...boardGameInput } = input;

      const [updatedBoardGame] = await transaction
        .update(boardGames)
        .set(boardGameInput)
        .where(eq(boardGames.id, boardGameId))
        .returning();

      if (creators) {
        await updateTableRelations({
          table: boardGamesCreators,
          where: { boardGameId },
          values: creators.map((creatorId) => ({
            creatorId,
            boardGameId,
          })),
          transaction,
        });
      }

      return updatedBoardGame;
    });
  }

  private mapSorting(key: string = 'updatedAt', direction: SortingOrder = 'desc') {
    return getDirectionFn(direction)(boardGames[key as keyof BoardGame]);
  }

  getEditableGame(id: number) {
    return this.deps.db.query.boardGames.findFirst({
      where: eq(boardGames.id, id),
      columns: {
        id: true,
        title: true,
        baseGameId: true,
        releaseYear: true,
        rating: true,
        imagePath: true,
      },
      with: {
        creators: true,
      },
    });
  }

  getBaseGames() {
    return this.deps.db
      .select({ label: boardGames.title, value: boardGames.id })
      .from(boardGames)
      .where(isNull(boardGames.baseGameId));
  }
}

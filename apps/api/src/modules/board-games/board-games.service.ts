import {
  PAGE_LIMITS,
  type BoardGameInput,
  type BoardGameResponse,
  type BoardGamesListQueryParams,
  type BoardGamesListResponse,
  type BoardGameUpdateInput,
} from '@hobbies-collection/shared';
import { throwIfNotFound } from '~/shared/helpers/throw-if-not-found.js';
import type { Deps } from '~/shared/types/deps.js';

export class BoardGamesService {
  constructor(private readonly deps: Deps<'boardGamesRepository'>) {}

  async getList(queries?: BoardGamesListQueryParams): Promise<BoardGamesListResponse> {
    const list = await this.deps.boardGamesRepository.list(queries);
    const total = await this.deps.boardGamesRepository.count();

    return {
      list,
      total,
      pageLimit: PAGE_LIMITS.boardGames,
    };
  }

  async getBoardGame(id: number): Promise<BoardGameResponse> {
    const data = await throwIfNotFound(this.deps.boardGamesRepository.get(id));

    const expansions = await this.deps.boardGamesRepository.getExpansions(data.id);

    return {
      ...data,
      creators: data.creators.map((row) => row.creator),
      expansions,
    };
  }

  deleteBoardGame(id: number) {
    return this.deps.boardGamesRepository.delete(id);
  }

  createBoardGame(input: BoardGameInput) {
    return this.deps.boardGamesRepository.create(input);
  }

  updateBoardGame(id: number, input: BoardGameUpdateInput) {
    return this.deps.boardGamesRepository.update(id, input);
  }
}

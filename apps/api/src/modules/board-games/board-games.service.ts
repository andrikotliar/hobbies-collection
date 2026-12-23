import {
  PAGE_LIMITS,
  type BoardGameAdminListResponse,
  type BoardGameInput,
  type BoardGameResponse,
  type BoardGamesListQueryParams,
  type BoardGamesListResponse,
  type BoardGameUpdateInput,
  type EditableBoardGameResponse,
} from '@hobbies-collection/shared';
import { throwIfNotFound } from '~/shared/helpers/throw-if-not-found.js';
import type { Deps } from '~/shared/types/deps.js';

export class BoardGamesService {
  constructor(private readonly deps: Deps<'boardGamesRepository' | 'storageService'>) {}

  async getList(queries?: BoardGamesListQueryParams): Promise<BoardGamesListResponse> {
    const list = await this.deps.boardGamesRepository.list(queries);
    const total = await this.deps.boardGamesRepository.count(queries);

    return {
      list: list.map((game) => ({
        ...game,
        year: game.releaseYear,
        imagePath: this.deps.storageService.constructFullObjectPath(game.imagePath),
      })),
      total,
      pageLimit: PAGE_LIMITS.boardGames,
    };
  }

  async getAdminList(queries?: BoardGamesListQueryParams): Promise<BoardGameAdminListResponse> {
    const list = await this.deps.boardGamesRepository.list(queries, true);
    const total = await this.deps.boardGamesRepository.count(queries, true);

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
      imagePath: this.deps.storageService.constructFullObjectPath(data.imagePath),
      creators: data.creators.map((row) => row.creator),
      expansions: expansions.map((expansion) => ({
        ...expansion,
        imagePath: this.deps.storageService.constructFullObjectPath(expansion.imagePath),
      })),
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

  async getEditableGame(id: number): Promise<EditableBoardGameResponse> {
    const game = await throwIfNotFound(this.deps.boardGamesRepository.getEditableGame(id));

    return {
      ...game,
      imagePath: this.deps.storageService.constructFullObjectPath(game.imagePath),
      creators: game.creators.map((creator) => creator.creatorId),
    };
  }

  getBaseGames() {
    return this.deps.boardGamesRepository.getBaseGames();
  }
}

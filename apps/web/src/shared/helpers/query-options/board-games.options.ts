import { queryOptions } from '@tanstack/react-query';
import { api, queryKey } from '~/shared/services/api';
import type { QueryParams } from '~/shared/types/extract-params';

export const buildGetBoardGamesListQueryOptions = (
  queryParams: QueryParams<typeof api.boardGames.getGamesList>,
) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getGamesList', queryParams),
    queryFn: () => api.boardGames.getGamesList({ queryParams }),
  });
};

export const buildGetBoardGameQueryOptions = (id: string) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getGame', id),
    queryFn: () => api.boardGames.getGame({ params: { id: Number(id) } }),
  });
};

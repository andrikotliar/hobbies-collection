import { queryOptions } from '@tanstack/react-query';
import { api, queryKey } from '~/shared/services/api';
import type { QueryParams } from '~/shared/types/extract-params';

export const buildGetBoardGamesListQueryOptions = (
  queryParams: QueryParams<typeof api.boardGames.getGamesList> = {},
) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getGamesList', queryParams),
    queryFn: () => api.boardGames.getGamesList({ queryParams }),
  });
};

export const buildAdminBoardGamesListQueryOptions = (
  queryParams: QueryParams<typeof api.boardGames.getAdminList>,
) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getAdminList', queryParams),
    queryFn: () => api.boardGames.getAdminList({ queryParams }),
  });
};

export const buildGetBoardGameQueryOptions = (id: string) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getGame', id),
    queryFn: () => api.boardGames.getGame({ params: { id: Number(id) } }),
  });
};

export const buildGetEditableBoardGameQueryOptions = (id: string) => {
  return queryOptions({
    queryKey: queryKey('boardGames.getEditableGame', id),
    queryFn: () => api.boardGames.getEditableGame({ params: { id: Number(id) } }),
  });
};

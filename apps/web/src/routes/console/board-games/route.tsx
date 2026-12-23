import { mutationOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { BoardGameForm } from '~/routes/console/board-games/-components/board-game-form';
import { getDefaultValues } from '~/routes/console/board-games/-helpers/get-default-values';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import { useFormModal } from '~/shared/context/form-modal-context';
import { buildAdminBoardGamesListQueryOptions } from '~/shared/helpers/query-options/board-games.options';
import { withFormModal } from '~/shared/helpers/with-form-modal';
import { api, queryKey } from '~/shared/services/api';

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: async (id: number) => {
      return await api.boardGames.deleteGame({ params: { id } });
    },
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('boardGames.getGamesList') },
        { queryKey: queryKey('boardGames.getAdminList') },
      ],
    },
  });
};

export const Route = createFileRoute('/console/board-games')({
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(
      buildAdminBoardGamesListQueryOptions(location.search),
    );
  },
  component: withFormModal(BoardGameForm, RouteComponent),
  staticData: {
    title: 'Board Games',
    backPath: '/console',
  },
});

function RouteComponent() {
  const search = Route.useSearch();
  const { data, isLoading } = useSuspenseQuery(buildAdminBoardGamesListQueryOptions(search));
  const { onOpen } = useFormModal();
  const navigate = Route.useNavigate();

  const handlePagination = (pageIndex: number) => {
    navigate({
      search: (prev) => ({ ...prev, pageIndex }),
    });
  };

  const handleView = (data: { id: number }) => {
    navigate({
      to: '/console/board-games/$id',
      params: { id: data.id.toString() },
      search: (prev) => prev,
    });
  };

  return (
    <div>
      <ConsolePageList
        data={data}
        isFetching={isLoading}
        getDeleteMutationOptions={getDeleteMutationOptions}
        onEdit={onOpen}
        onCreate={() => onOpen(getDefaultValues())}
        onPageChange={handlePagination}
        onView={handleView}
        isViewVisible={(data) => data.baseGameId === null}
      />
      <Outlet />
    </div>
  );
}

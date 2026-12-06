import { mutationOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { BoardGameForm } from '~/routes/console/board-games/-components/board-game-form';
import { getDefaultValues } from '~/routes/console/board-games/-helpers/get-default-values';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import { useFormModal } from '~/shared/context/form-modal-context';
import { buildGetBoardGamesListQueryOptions } from '~/shared/helpers/query-options/board-games.options';
import { withFormModal } from '~/shared/helpers/with-form-modal';
import { queryKey } from '~/shared/services/api';

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: async (id: number) => {
      return { id };
    },
    meta: {
      invalidateQueries: [{ queryKey: queryKey('boardGames.getGamesList') }],
    },
  });
};

export const Route = createFileRoute('/console/board-games')({
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetBoardGamesListQueryOptions(location.search));
  },
  component: withFormModal(BoardGameForm, RouteComponent),
  staticData: {
    title: 'Board Games',
    backPath: '/console',
  },
});

function RouteComponent() {
  const search = Route.useSearch();
  const { data, isLoading } = useSuspenseQuery(buildGetBoardGamesListQueryOptions(search));
  const { onOpen } = useFormModal();

  return (
    <div>
      <ConsolePageList
        data={data}
        isFetching={isLoading}
        getDeleteMutationOptions={getDeleteMutationOptions}
        onEdit={() => {}}
        onCreate={() => onOpen(getDefaultValues())}
      />
    </div>
  );
}

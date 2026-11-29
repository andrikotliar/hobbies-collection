import { createFileRoute } from '@tanstack/react-router';
import { PageTitle } from '~/shared/components/layout/page-title';
import { buildGetBoardGamesListQueryOptions } from '~/shared/helpers/query-options/board-games.options';

export const Route = createFileRoute('/board-games')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(buildGetBoardGamesListQueryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <PageTitle>Board Games</PageTitle>
    </div>
  );
}

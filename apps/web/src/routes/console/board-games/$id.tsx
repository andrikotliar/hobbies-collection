import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { BoardGameDrawer } from '~/shared/components/drawers/board-game/board-game-drawer';
import { ErrorDrawer } from '~/shared/components/drawers/error/error-drawer';
import { buildGetBoardGameQueryOptions } from '~/shared/helpers/query-options/board-games.options';

export const Route = createFileRoute('/console/board-games/$id')({
  component: RouteComponent,
  errorComponent: (props) => (
    <ErrorDrawer {...props} closePath="/console/books" title="Error displaying the book" />
  ),
  staticData: {
    title: 'Board Games',
    backPath: '/console/board-games',
  },
});

function RouteComponent() {
  const params = Route.useParams();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useQuery(buildGetBoardGameQueryOptions(params.id));

  const closeDrawer = () => {
    navigate({ to: '/console/board-games', search: (prev) => prev });
  };

  return <BoardGameDrawer data={data} isLoading={isLoading} onCloseNavigation={closeDrawer} />;
}

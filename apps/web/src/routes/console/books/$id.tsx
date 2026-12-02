import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { BookDrawer } from '~/shared/components/drawers/book/book-drawer';
import { ErrorDrawer } from '~/shared/components/drawers/error/error-drawer';
import { buildGetBookQueryOptions } from '~/shared/helpers/query-options/books.options';

export const Route = createFileRoute('/console/books/$id')({
  component: RouteComponent,
  errorComponent: (props) => (
    <ErrorDrawer {...props} closePath="/console/books" title="Error displaying the book" />
  ),
  staticData: {
    title: 'Books',
    backPath: '/console',
  },
});

function RouteComponent() {
  const params = Route.useParams();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useQuery(buildGetBookQueryOptions(params.id));

  const closeDrawer = () => {
    navigate({ to: '/console/books', search: (prev) => prev });
  };

  return <BookDrawer data={data} isLoading={isLoading} onCloseNavigation={closeDrawer} />;
}

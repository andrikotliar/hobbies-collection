import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { BookDrawer } from '~/shared/components/drawers/book/book-drawer';
import { ErrorDrawer } from '~/shared/components/drawers/error/error-drawer';
import { buildGetBookQueryOptions } from '~/shared/helpers/query-options/books.options';

export const Route = createFileRoute('/books/$id')({
  component: RouteComponent,
  errorComponent: (props) => (
    <ErrorDrawer {...props} closePath="/books" title="Error displaying the book" />
  ),
});

function RouteComponent() {
  const params = Route.useParams();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useQuery(buildGetBookQueryOptions(params.id));

  const closeDrawer = () => {
    navigate({ to: '/books', search: (prev) => prev });
  };

  return <BookDrawer data={data} isLoading={isLoading} onCloseNavigation={closeDrawer} />;
}

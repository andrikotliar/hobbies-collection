import { createFileRoute } from '@tanstack/react-router';
import { PageTitle } from '~/shared/components/layout/page-title';
import { buildGetBooksListQueryOptions } from '~/shared/helpers/query-options/books.options';

export const Route = createFileRoute('/books')({
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetBooksListQueryOptions(location.search));
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <PageTitle>Books</PageTitle>
    </div>
  );
}

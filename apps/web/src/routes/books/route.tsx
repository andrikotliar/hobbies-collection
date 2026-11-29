import { createFileRoute } from '@tanstack/react-router';
import { PageLayout } from '~/shared/components/layout/page-layout';
import { PageTitle } from '~/shared/components/layout/page-title';
import { buildGetAuthStateQueryOptions } from '~/shared/helpers/query-options/auth.options';
import { buildGetBooksListQueryOptions } from '~/shared/helpers/query-options/books.options';

export const Route = createFileRoute('/books')({
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetAuthStateQueryOptions());
    await context.queryClient.ensureQueryData(buildGetBooksListQueryOptions(location.search));
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <PageLayout>
      <PageTitle>Books</PageTitle>
    </PageLayout>
  );
}

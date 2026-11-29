import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { PageGrid } from '~/shared/components/layout/page-grid';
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
  const search = Route.useSearch();
  const { data, isLoading } = useSuspenseQuery(buildGetBooksListQueryOptions(search));

  return (
    <PageLayout>
      <div className="flex flex-col gap-5">
        <PageTitle>Books</PageTitle>
        <PageGrid
          data={data}
          isFetching={isLoading}
          itemLinkTo="/books/$id"
          itemBanner={{
            label: 'Planned',
            isVisible: (item) => item.status === 'PLANNED',
            styles: 'text-white bg-cyan-600',
          }}
        />
      </div>
      <div className="w-75 shrink-0"></div>
    </PageLayout>
  );
}

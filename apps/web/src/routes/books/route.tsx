import { BooksListQueryParamsSchema } from '@hobbies-collection/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { PageGrid } from '~/shared/components/layout/page-grid';
import { PageLayout } from '~/shared/components/layout/page-layout';
import { PageTitle } from '~/shared/components/layout/page-title';
import { Pagination } from '~/shared/components/layout/pagination';
import { buildGetBooksListQueryOptions } from '~/shared/helpers/query-options/books.options';

export const Route = createFileRoute('/books')({
  validateSearch: (search) => BooksListQueryParamsSchema.parse(search),
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetBooksListQueryOptions(location.search));
  },
  component: RouteComponent,
});

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useSuspenseQuery(buildGetBooksListQueryOptions(search));

  const handlePageChange = (pageIndex: number) => {
    navigate({ search: (prev) => ({ ...prev, pageIndex }) });
  };

  return (
    <PageLayout>
      <div className="flex flex-col gap-5 min-h-[calc(100vh-40px)] w-full">
        <PageTitle>Books</PageTitle>
        <PageGrid
          data={data.list}
          isFetching={isLoading}
          itemLinkTo="/books/$id"
          itemBanner={{
            label: 'Planned',
            isVisible: (item) => item.status === 'PLANNED',
            styles: 'text-white bg-cyan-600',
          }}
        />
        <div className="mt-auto">
          <Pagination
            total={data.total}
            perPageCounter={data.pageLimit}
            onPageChange={handlePageChange}
            currentPageIndex={search.pageIndex}
          />
        </div>
      </div>
      <Outlet />
    </PageLayout>
  );
}

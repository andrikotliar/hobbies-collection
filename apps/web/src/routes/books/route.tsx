import { BooksListQueryParamsSchema } from '@hobbies-collection/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { XIcon } from 'lucide-react';
import { Button } from '~/shared/components/controls/button';
import { PageGrid } from '~/shared/components/layout/page-grid';
import { PageLayout } from '~/shared/components/layout/page-layout';
import { PageTitle } from '~/shared/components/layout/page-title';
import { Pagination } from '~/shared/components/layout/pagination';
import { countObjectKeys } from '~/shared/helpers/count-keys';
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

  const clearFilters = () => {
    navigate({ to: '/books' });
  };

  const filtersCount = countObjectKeys(search, { notIn: ['order', 'orderKey', 'pageIndex'] });

  return (
    <PageLayout>
      <div className="flex flex-col gap-5 min-h-[calc(100vh-40px)] w-full">
        <div className="flex items-center gap-5 justify-between">
          <PageTitle>Books</PageTitle>
          {filtersCount > 0 && (
            <Button icon={<XIcon />} onClick={clearFilters} variant="light" size="small">
              Clear filters
            </Button>
          )}
        </div>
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

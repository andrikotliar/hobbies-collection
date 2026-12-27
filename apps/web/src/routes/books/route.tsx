import { BooksListQueryParamsSchema } from '@hobbies-collection/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { XIcon } from 'lucide-react';
import { BookStats } from '~/routes/books/-components/book-stats';
import { booksSorting } from '~/routes/books/-configs/books-sorting';
import { Button } from '~/shared/components/controls/button';
import { PageGrid } from '~/shared/components/layout/page-grid';
import { PageHeaderFilters } from '~/shared/components/layout/page-header-filters';
import { PageLayout } from '~/shared/components/layout/page-layout';
import { PageTitle } from '~/shared/components/layout/page-title';
import { Pagination } from '~/shared/components/layout/pagination';
import type { SortingParams } from '~/shared/components/modals/sorting-popup';
import { countObjectKeys } from '~/shared/helpers/count-keys';
import {
  buildGetBooksListQueryOptions,
  buildGetBookStatsQueryOptions,
} from '~/shared/helpers/query-options/books.options';
import { useDebouncedSearch } from '~/shared/hooks/use-debounced-search';

export const Route = createFileRoute('/books')({
  validateSearch: (search) => BooksListQueryParamsSchema.parse(search),
  loader: async ({ context, location }) => {
    const result = await context.queryClient.ensureQueryData(
      buildGetBooksListQueryOptions(location.search),
    );

    if (result.list.some((book) => book.status === 'PLANNED')) {
      await context.queryClient.ensureQueryData(buildGetBookStatsQueryOptions());
    }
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

  const handleSearch = useDebouncedSearch((value) => {
    if (!value.length) {
      navigate({
        search: (prev) => ({
          ...prev,
          pageIndex: 0,
          q: undefined,
        }),
      });
      return;
    }

    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex: 0,
        q: value,
      }),
    });
  });

  const handleSorting = (sorting: SortingParams) => {
    navigate({
      search: (prev) => ({
        ...prev,
        ...sorting,
        pageIndex: 0,
      }),
    });
  };

  const clearFilters = () => {
    navigate({ to: '/books' });
  };

  const filtersCount = countObjectKeys(search, { notIn: ['order', 'orderKey', 'pageIndex'] });
  const hasStatusFilter = search.status || data.list.some((book) => book.status === 'PLANNED');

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
        <div className="flex justify-between items-start flex-wrap gap-3 flex-col-reverse xl:flex-row">
          {hasStatusFilter && <BookStats />}
          <PageHeaderFilters
            onSearch={handleSearch}
            sortingFieldsConfig={booksSorting}
            onSort={handleSorting}
            sortingValues={{
              order: search.order ?? 'desc',
              key: search.orderKey ?? 'publicationYear',
            }}
          />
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

import { BooksAdminListQueryParamsSchema, type ListOption } from '@hobbies-collection/shared';
import { mutationOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useCallback, useMemo, useState } from 'react';
import type z from 'zod';
import { BookForm } from '~/routes/console/books/-components/book-form';
import { getBookFormBaseDefaultValues } from '~/routes/console/books/-configs/book-form-default-values';
import { FiltersSidebar } from '~/shared/components/filters/filters-sidebar';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import { ContentWithSidebar } from '~/shared/components/layout/content-with-sidebar';
import type { SortingParams } from '~/shared/components/modals/sorting-popup';
import {
  booksAdminFiltersDefaultConfig,
  BooksAdminFiltersSchema,
  getBooksAdminFiltersConfig,
} from '~/shared/configs/books-filters-config';
import { useFormModal } from '~/shared/context/form-modal-context';
import { countObjectKeys } from '~/shared/helpers/count-keys';
import { filterValues } from '~/shared/helpers/filter-values';
import { buildGetBooksAdminListQueryOptions } from '~/shared/helpers/query-options/books.options';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import { withFormModal } from '~/shared/helpers/with-form-modal';
import { api, queryKey } from '~/shared/services/api';

export const Route = createFileRoute('/console/books')({
  validateSearch: (search) => BooksAdminListQueryParamsSchema.parse(search),
  loader: async ({ location, context }) => {
    await context.queryClient.ensureQueryData(buildGetBooksAdminListQueryOptions(location.search));
    await context.queryClient.ensureQueryData(buildGetInitialDataQueryOptions());
  },
  component: withFormModal(BookForm, RouteComponent),
  staticData: {
    title: 'Books',
    backPath: '/console',
  },
});

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: async (id: number) => api.books.deleteBook({ params: { id } }),
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('books.getList') },
        { queryKey: queryKey('books.getAdminList') },
      ],
    },
  });
};

const sortingFields: ListOption<string>[] = [
  {
    label: 'Updated At',
    value: 'updatedAt',
  },
  {
    label: 'Reading Order',
    value: 'readingOrder',
  },
];

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useQuery(buildGetBooksAdminListQueryOptions(search));
  const { data: initialData } = useSuspenseQuery(buildGetInitialDataQueryOptions());
  const { onOpen } = useFormModal();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleSearch = useCallback((value: string) => {
    navigate({
      search: (params) => ({
        ...params,
        pageIndex: 0,
        q: value,
      }),
    });
  }, []);

  const handleSorting = (params: SortingParams) => {
    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex: 0,
        order: params.order,
        orderKey: params.orderKey,
      }),
    });
  };

  const filtersCount = countObjectKeys(search, { notIn: ['order', 'orderKey', 'pageIndex', 'q'] });

  const submitFilter = (data: z.infer<typeof BooksAdminFiltersSchema>) => {
    const filledOptions = filterValues(data);
    navigate({
      search: (prev) => ({
        ...prev,
        ...filledOptions,
        pageIndex: 0,
      }),
    });
    setIsSidebarOpen(false);
  };

  const handleReset = () => {
    navigate({
      to: '/console/books',
    });
    setIsSidebarOpen(false);
  };

  const handlePagination = (pageIndex: number) => {
    navigate({
      search: (prev) => ({ ...prev, pageIndex }),
    });
  };

  const filtersConfig = useMemo(() => {
    return getBooksAdminFiltersConfig(initialData, search.authorIds);
  }, [initialData, search]);

  const handleViewBook = (data: { id: number }) => {
    navigate({
      to: '/console/books/$id',
      params: { id: data.id.toString() },
      search: (prev) => prev,
    });
  };

  return (
    <ContentWithSidebar>
      <FiltersSidebar
        isOpen={isSidebarOpen}
        onToggle={setIsSidebarOpen}
        defaultValues={{ ...booksAdminFiltersDefaultConfig, ...search }}
        schema={BooksAdminFiltersSchema}
        onSubmit={submitFilter}
        resetValues={booksAdminFiltersDefaultConfig}
        config={filtersConfig}
        filtersCount={filtersCount}
        onReset={handleReset}
        heightReducer="60px"
        topPositionMargin="80px"
      />
      <ConsolePageList
        data={data}
        isFetching={isLoading}
        getDeleteMutationOptions={getDeleteMutationOptions}
        onEdit={onOpen}
        onSearch={handleSearch}
        sorting={{ apply: handleSorting, fields: sortingFields }}
        onCreate={() => onOpen(getBookFormBaseDefaultValues())}
        onOpenMobileFilter={() => setIsSidebarOpen(true)}
        onPageChange={handlePagination}
        onView={handleViewBook}
      />
      <Outlet />
    </ContentWithSidebar>
  );
}

import type z from 'zod';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useCallback, useMemo, useState } from 'react';
import { mutationOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { GetAdminListQuerySchema, type ListOption } from '@hobbies-collection/shared';
import { api, queryKey } from '~/shared/services/api';
import { filterValues } from '~/shared/helpers/filter-values';
import { countObjectKeys } from '~/shared/helpers/count-keys';
import type { SortingParams } from '~/shared/components/modals/sorting-popup';
import { ContentWithSidebar } from '~/shared/components/layout/content-with-sidebar';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import {
  AdminFiltersSchema,
  defaultAdminFilters,
  getAdminFiltersConfig,
} from '~/shared/configs/get-admin-filters-config';
import { buildGetFilmsAdminListQueryOptions } from '~/shared/helpers/query-options/films.options';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';
import { FiltersSidebar } from '~/shared/components/filters/filters-sidebar';

export const Route = createFileRoute('/console/films')({
  validateSearch: (search) => {
    return GetAdminListQuerySchema.parse(search);
  },
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetFilmsAdminListQueryOptions(location.search));
    await context.queryClient.ensureQueryData(buildGetInitialDataQueryOptions());
  },
  component: PageContainer,
  staticData: {
    title: 'Films',
    backPath: '/console',
  },
  head: () => ({
    meta: [
      {
        title: buildMetaTitle('Films'),
      },
    ],
  }),
});

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: (id: number) => api.films.delete({ params: { id } }),
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('films.getAdminList') },
        { queryKey: queryKey('films.getList') },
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
    label: 'Latest added',
    value: 'addedAt',
  },
  {
    label: 'Release Date',
    value: 'releaseDate',
  },
  {
    label: 'Title',
    value: 'title',
  },
];

function PageContainer() {
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, isFetching } = useQuery(buildGetFilmsAdminListQueryOptions(searchParams));
  const { data: initialData, isFetching: isInitialDataFetching } = useSuspenseQuery(
    buildGetInitialDataQueryOptions(),
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handlePageChange = (pageIndex: number) => {
    navigate({
      search: (params) => ({
        ...params,
        pageIndex,
      }),
    });
  };

  const handleEditFilm = (data: { id: number }) => {
    navigate({
      to: '/console/films/$id',
      params: { id: data.id.toString() },
      search: searchParams,
    });
  };

  const handleViewFilm = (data: { id: number }) => {
    navigate({
      to: '/console/films/view/$id',
      params: { id: data.id.toString() },
      search: (prev) => prev,
    });
  };

  const filterFilms = (data: z.infer<typeof AdminFiltersSchema>) => {
    const appliedFilters = filterValues(data);

    const searchParams = {
      ...appliedFilters,
      pageIndex: 0,
    };

    navigate({
      search: searchParams,
    });
    setIsSidebarOpen(false);
  };

  const handleReset = () => {
    navigate({
      to: '/console/films',
      search: {
        pageIndex: 0,
      },
    });
    setIsSidebarOpen(false);
  };

  const filtersConfig = useMemo(() => {
    return getAdminFiltersConfig(initialData);
  }, [initialData]);

  const initialFilters = useMemo(() => {
    return {
      ...defaultAdminFilters,
      ...searchParams,
    };
  }, [searchParams]);

  const filtersCount = countObjectKeys(searchParams, {
    notIn: ['pageIndex', 'order', 'orderKey', 'q'],
  });

  const handleSearch = useCallback((value: string) => {
    navigate({
      search: (params) => ({
        ...params,
        pageIndex: 0,
        q: value,
      }),
    });
  }, []);

  const handleApplySorting = useCallback((sorting: SortingParams) => {
    navigate({
      search: (params) => ({
        ...params,
        ...sorting,
        pageIndex: 0,
      }),
    });
  }, []);

  return (
    <ContentWithSidebar>
      <FiltersSidebar
        isLoading={isInitialDataFetching}
        isOpen={isSidebarOpen}
        onToggle={setIsSidebarOpen}
        heightReducer="60px"
        topPositionMargin="80px"
        config={filtersConfig}
        defaultValues={initialFilters}
        resetValues={defaultAdminFilters}
        onSubmit={filterFilms}
        schema={AdminFiltersSchema}
        filtersCount={filtersCount}
        onReset={handleReset}
      />
      <ConsolePageList
        data={data}
        getDeleteMutationOptions={getDeleteMutationOptions}
        onEdit={handleEditFilm}
        onView={handleViewFilm}
        onSearch={handleSearch}
        isFetching={isFetching}
        filterCount={filtersCount}
        onNavigateToForm="/console/films/$id"
        createItemTitle="New film"
        onPageChange={handlePageChange}
        onOpenMobileFilter={() => setIsSidebarOpen(true)}
        sorting={{
          fields: sortingFields,
          apply: handleApplySorting,
        }}
      />
      <Outlet />
    </ContentWithSidebar>
  );
}

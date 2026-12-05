import type z from 'zod';
import { useMemo, useState } from 'react';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { GetFilmsListQuerySchema } from '@hobbies-collection/shared';
import { filterValues } from '~/shared/helpers/filter-values';
import { countObjectKeys } from '~/shared/helpers/count-keys';
import { buildGetFilmsListQueryOptions } from '~/shared/helpers/query-options/films.options';
import { APP_TITLE } from '~/shared/constants/app';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import { FilmsSection } from '~/routes/films/-components/films-section';
import {
  filterDefaultValues,
  FiltersSchema,
  getFiltersConfig,
} from '~/shared/configs/films-filters-config';
import { FiltersSidebar } from '~/shared/components/filters/filters-sidebar';
import { PageLayout } from '~/shared/components/layout/page-layout';

export const Route = createFileRoute('/films')({
  validateSearch: (search) => {
    return GetFilmsListQuerySchema.parse(search);
  },
  loader: async ({ context, location }) => {
    return await context.queryClient.ensureQueryData(
      buildGetFilmsListQueryOptions(location.search),
    );
  },
  component: RootPageContainer,
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.allFilmsCount
          ? `${APP_TITLE} (${loaderData?.allFilmsCount} films)`
          : APP_TITLE,
      },
    ],
  }),
});

function RootPageContainer() {
  const routeSearch = Route.useSearch();
  const navigate = Route.useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { data: initialData, isFetching: isInitialDataLoading } = useSuspenseQuery(
    buildGetInitialDataQueryOptions(),
  );

  const filtersConfig = useMemo(() => {
    if (!initialData) {
      return [];
    }

    return getFiltersConfig(initialData);
  }, [initialData]);

  const submitFilter = (data: z.infer<typeof FiltersSchema>) => {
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
      to: '/',
    });
    setIsSidebarOpen(false);
  };

  const initialFilters = useMemo(() => {
    return {
      ...filterDefaultValues,
      ...routeSearch,
    };
  }, [routeSearch]);

  const filtersCount = countObjectKeys(routeSearch, { notIn: ['pageIndex'] });

  return (
    <PageLayout>
      <FilmsSection onToggleFilter={() => setIsSidebarOpen(true)} />
      <FiltersSidebar
        isLoading={isInitialDataLoading}
        topPositionMargin="20px"
        heightReducer="0px"
        isOpen={isSidebarOpen}
        onToggle={setIsSidebarOpen}
        defaultValues={initialFilters}
        resetValues={filterDefaultValues}
        onSubmit={submitFilter}
        schema={FiltersSchema}
        onReset={handleReset}
        filtersCount={filtersCount}
        config={filtersConfig}
      />
      <Outlet />
    </PageLayout>
  );
}

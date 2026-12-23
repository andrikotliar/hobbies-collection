import { getRouteApi } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import type { ListOption } from '@hobbies-collection/shared';
import { useMemo, useState } from 'react';
import { buildGetFilmsListQueryOptions } from '~/shared/helpers/query-options/films.options';
import { useDebouncedSearch } from '~/shared/hooks/use-debounced-search';
import type { SortingParams } from '~/shared/components/modals/sorting-popup';
import { countObjectKeys } from '~/shared/helpers/count-keys';
import { PageTopNavigation } from '~/shared/components/layout/page-top-navigation';
import { getFilmsPagesTopNavConfig } from '~/shared/configs/films-pages-top-nav-config';
import { PageHeaderFilters } from '~/shared/components/layout/page-header-filters';
import { CurrentEvents } from '~/routes/films/-components/current-events';
import { AdditionalInfoSection } from '~/routes/films/-components/additional-info-section';
import { PageGrid } from '~/shared/components/layout/page-grid';
import { Pagination } from '~/shared/components/layout/pagination';
import { TrailerWindow } from '~/routes/films/-components/trailer-window';
import { getYearValue } from '~/shared/helpers/get-year-value';

const routeApi = getRouteApi('/films');

const sortingFields: ListOption<string, { isNotSelectable?: boolean }>[] = [
  {
    label: 'Release order',
    value: 'releaseDate',
  },
  {
    label: 'Latest added',
    value: 'addedAt',
  },
  {
    label: 'Updated At',
    value: 'updatedAt',
  },
  {
    label: 'Title',
    value: 'title',
  },
  {
    label: 'Box Office',
    value: 'boxOffice',
  },
  {
    label: 'Collection order',
    value: 'collectionId',
    isNotSelectable: true,
  },
];

type FilmsSectionProps = {
  onToggleFilter: VoidFunction;
};

export const FilmsSection = ({ onToggleFilter }: FilmsSectionProps) => {
  const searchParams = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { data, isFetching } = useQuery(buildGetFilmsListQueryOptions(searchParams));
  const [selectedFilmId, setSelectedFilmId] = useState<number | null>(null);

  const mappedData = useMemo(() => {
    if (!data) {
      return [];
    }
    return data.list.map((film) => ({
      ...film,
      year: getYearValue(film),
    }));
  }, [data]);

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

  const handlePageNavigation = (pageIndex: number) => {
    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex,
      }),
    });
  };

  const handleSorting = (sorting: SortingParams) => {
    navigate({
      search: (prev) => ({
        ...prev,
        ...sorting,
        pageIndex: 0,
      }),
    });
  };

  const getSortingValues = () => {
    if (searchParams.collectionId) {
      return {
        order: 'asc' as const,
        key: 'collectionId',
      };
    }

    if (searchParams.order && searchParams.orderKey) {
      return {
        order: searchParams.order,
        key: searchParams.orderKey,
      };
    }

    return {
      order: 'desc' as const,
      key: 'releaseDate',
    };
  };

  const sortingValues = getSortingValues();

  const filterCount = countObjectKeys(searchParams, { notIn: ['pageIndex', 'order', 'orderKey'] });

  return (
    <div className="relative w-full flex flex-col gap-5">
      <div className="flex gap-5 flex-col xl:flex-row items-center justify-between flex-wrap">
        <PageTopNavigation getLinks={getFilmsPagesTopNavConfig} />
        <PageHeaderFilters
          sortingFieldsConfig={sortingFields}
          onSort={handleSorting}
          onSearch={handleSearch}
          sortingValues={sortingValues}
          isSortingDisabled={searchParams.collectionId !== undefined}
          onToggleFilter={onToggleFilter}
          filterCount={filterCount}
        />
      </div>
      <CurrentEvents data={data} />
      <AdditionalInfoSection info={data?.additionalInfo} />
      <PageGrid
        itemLinkTo="/films/$id"
        data={mappedData}
        isFetching={isFetching}
        clickableParams={{
          isClickable: (item) => item.upcoming,
          onClick: (item) => setSelectedFilmId(item.id),
        }}
        itemBanner={{
          label: 'Upcoming',
          isVisible: (item) => item.upcoming,
          styles: 'text-white bg-red-400',
        }}
      />
      <div className="mt-auto">
        <Pagination
          total={data?.total}
          onPageChange={handlePageNavigation}
          currentPageIndex={searchParams.pageIndex}
          perPageCounter={data?.pageLimit}
          totalLabel="films"
        />
      </div>
      <TrailerWindow filmId={selectedFilmId} onClose={() => setSelectedFilmId(null)} />
    </div>
  );
};

import type { FileRoutesByTo } from '~/routeTree.gen';
import { Link, useLocation } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { NEW_ITEM_ID, PAGE_LIMITS, type ListOption } from '@hobbies-collection/shared';
import { SortingPopup, type SortingParams } from '~/shared/components/modals/sorting-popup';
import { Pagination } from '~/shared/components/layout/pagination';
import type { DefaultListItem } from '~/shared/types/default-list-item';
import type { GetDeleteMutationOptions } from '~/shared/types/delete-mutation-options';
import { ConsolePageListSearch } from '~/shared/components/layout/console-page-list-search';
import { ConsolePageListContent } from '~/shared/components/layout/console-page-list-content';
import type { ConsolePageListItemRow } from '~/shared/components/layout/console-page-list-item-row';
import { FilterButton } from '~/shared/components/filters/filter-button';

type ListData<T extends DefaultListItem> = {
  list: T[];
  total?: number;
  pageLimit?: number;
};

type SortingConfig = {
  apply: (params: SortingParams) => void;
  fields: ListOption<string>[];
};

type ListProps<T extends DefaultListItem> = {
  data: ListData<T> | undefined;
  isFetching?: boolean;
  createItemTitle?: string;
  onNavigateToForm?: keyof FileRoutesByTo;
  navigationParameter?: string;
  sorting?: SortingConfig;
  filterCount?: number;
  getDeleteMutationOptions?: GetDeleteMutationOptions;
  onCreate?: VoidFunction;
  onOpenMobileFilter?: VoidFunction;
  onPageChange?: (pageIndex: number) => void;
  onSearch?: (value: string) => void;
} & Omit<React.ComponentProps<typeof ConsolePageListItemRow<T>>, 'data' | 'onDelete'>;

export const ConsolePageList = <T extends DefaultListItem>({
  data,
  isFetching = true,
  onNavigateToForm,
  createItemTitle = 'Create item',
  sorting,
  filterCount,
  onCreate,
  onOpenMobileFilter,
  onPageChange,
  onSearch,
  ...props
}: ListProps<T>) => {
  const location = useLocation();

  const shouldShowHeader = !!onNavigateToForm || !!onCreate;
  const shouldShowFilters = !!onSearch || !!sorting || !!onOpenMobileFilter;

  return (
    <div className="relative flex flex-col gap-5 grow w-full">
      {shouldShowFilters && (
        <div className="flex gap-2">
          {typeof onSearch === 'function' && <ConsolePageListSearch onSearch={onSearch} />}
          {sorting && (
            <SortingPopup
              fields={sorting.fields}
              onSorting={sorting.apply}
              defaultOrderKey={location.search.orderKey ?? sorting.fields[0].value}
              defaultOrder={location.search.order ?? 'desc'}
            />
          )}
          {typeof onOpenMobileFilter === 'function' && (
            <FilterButton onClick={onOpenMobileFilter} filterCount={filterCount} />
          )}
        </div>
      )}
      <div>
        {shouldShowHeader && (
          <div className="bg-slate-200 rounded-t-lg px-2.5 pt-2.5 pb-3.5 -mb-1">
            {onNavigateToForm && (
              <Link
                className="flex items-center gap-1 leading-px uppercase text-sm font-bold hover:text-sky-600"
                to={onNavigateToForm}
                params={{ id: NEW_ITEM_ID }}
              >
                <PlusIcon size={18} />
                <span>{createItemTitle}</span>
              </Link>
            )}
            {typeof onCreate === 'function' && (
              <button
                onClick={onCreate}
                className="cursor-pointer flex items-center gap-1 leading-px uppercase text-sm font-bold hover:text-sky-600"
              >
                <PlusIcon size={18} />
                <span>{createItemTitle}</span>
              </button>
            )}
          </div>
        )}
        <ConsolePageListContent isFetching={isFetching} list={data?.list} {...props} />
      </div>
      {typeof onPageChange === 'function' && (
        <div>
          <Pagination
            total={data?.total ?? 0}
            perPageCounter={data?.pageLimit ?? PAGE_LIMITS.default}
            onPageChange={onPageChange}
            currentPageIndex={location.search.pageIndex ?? 0}
          />
        </div>
      )}
    </div>
  );
};

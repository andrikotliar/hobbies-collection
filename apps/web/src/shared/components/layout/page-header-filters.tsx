import { SearchIcon } from 'lucide-react';
import type { ListOption, SortingOrder } from '@hobbies-collection/shared';
import { FilterButton } from '~/shared/components/filters/filter-button';
import { SortingPopup, type SortingParams } from '~/shared/components/modals/sorting-popup';
import { TextInput } from '~/shared/components/controls/text-input';

type PageHeaderFiltersProps<TSortingField extends ListOption<any>> = {
  onSearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleFilter?: VoidFunction;
  onSort: (values: SortingParams) => void;
  filterCount?: number;
  sortingFieldsConfig: TSortingField[];
  sortingValues: {
    order: SortingOrder;
    key: string;
  };
  isSortingDisabled?: boolean;
};

export const PageHeaderFilters = <TSortingField extends ListOption<any>>({
  onSearch,
  onToggleFilter,
  onSort,
  filterCount = 0,
  sortingFieldsConfig,
  sortingValues,
  isSortingDisabled = false,
}: PageHeaderFiltersProps<TSortingField>) => {
  return (
    <div className="_header-filters w-full flex justify-start xl:w-auto items-center relative xl:justify-end gap-2.5 grow p-1 overflow-hidden">
      <TextInput
        icon={<SearchIcon />}
        placeholder="Search films"
        className="xl:max-w-md w-full max-md:has-[input:focus]:calc(100wv-40px) max-md:has-[input:focus]:shrink-0"
        onChange={onSearch}
        isClearable={false}
      />
      <SortingPopup
        fields={sortingFieldsConfig}
        onSorting={onSort}
        defaultOrder={sortingValues.order}
        defaultOrderKey={sortingValues.key}
        isDisabled={isSortingDisabled}
      />
      {typeof onToggleFilter === 'function' && (
        <FilterButton onClick={onToggleFilter} filterCount={filterCount} />
      )}
    </div>
  );
};

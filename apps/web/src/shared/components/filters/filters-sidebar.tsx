import clsx from 'clsx';
import { Loader } from '~/shared/components/ui/loader';
import { RefreshCcwIcon, SearchIcon, XIcon } from 'lucide-react';
import { BLOCKING_SCROLL_CLASS_NAME } from '~/shared/constants/app';
import type { FilterItem } from '~/shared/types/filter';
import { FormProvider, type DefaultValues } from 'react-hook-form';
import { defineCssProperties } from '~/shared/helpers/define-css-properties';
import type z from 'zod';
import { TextInput } from '~/shared/components/controls/text-input';
import { Button } from '~/shared/components/controls/button';
import { useFiltersForm } from '~/shared/hooks/use-filters-form';
import { FilterOptions } from '~/shared/components/filters/filter-option-variants';

type Props<TDefaultValues extends Record<string, any>, TSchema extends z.ZodType> = {
  isOpen: boolean;
  onToggle: React.Dispatch<React.SetStateAction<boolean>>;
  isLoading?: boolean;
  heightReducer?: `${string}px`;
  topPositionMargin?: `${string}px`;
  config: FilterItem<TDefaultValues>[];
  defaultValues: DefaultValues<TDefaultValues>;
  resetValues: TDefaultValues;
  filtersCount: number;
  onSubmit: (data: TDefaultValues) => void;
  onReset?: () => void;
  schema: TSchema;
};

const SidebarContentWrapper = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return (
    <div
      className={clsx(
        'fixed shrink-0 w-full h-full left-0 top-0 bottom-25 z-9999 md:z-1 transition-transform overflow-hidden md:rounded-lg md:border md:border-slate-300',
        'md:w-75 md:sticky md:top-(--sidebar-top-position-margin) md:h-[calc(100vh-40px-var(--sidebar-height-reducer))]',
        className,
      )}
      {...props}
    />
  );
};

export const FiltersSidebar = <
  TDefaultValues extends Record<string, any>,
  TSchema extends z.ZodType,
>({
  isOpen,
  onToggle,
  isLoading = false,
  heightReducer = '0px',
  topPositionMargin = '0px',
  config,
  defaultValues,
  onSubmit,
  onReset,
  filtersCount,
  schema,
  resetValues,
}: Props<TDefaultValues, TSchema>) => {
  const { filtersForm, filteredConfig, values, searchFilter, handleSubmit, resetForm } =
    useFiltersForm({ config, defaultValues, onSubmit, onReset, schema, resetValues });

  const cssProperties = defineCssProperties({
    '--sidebar-height-reducer': heightReducer,
    '--sidebar-top-position-margin': topPositionMargin,
  });

  if (isLoading) {
    return (
      <SidebarContentWrapper style={cssProperties}>
        <Loader />
      </SidebarContentWrapper>
    );
  }

  return (
    <SidebarContentWrapper
      className={clsx(
        'md:visible',
        isOpen
          ? `visible translate-y-0 ${BLOCKING_SCROLL_CLASS_NAME}`
          : 'invisible  translate-y-5 md:translate-y-0',
      )}
      style={cssProperties}
    >
      <FormProvider {...filtersForm}>
        <div className="flex items-center h-15 px-2.5 bg-slate-100">
          <TextInput
            onChange={searchFilter}
            icon={<SearchIcon />}
            placeholder="Search filter or group"
          />
        </div>
        <form
          onSubmit={filtersForm.handleSubmit(handleSubmit)}
          className="flex flex-col h-[calc(100%-60px)] overflow-hidden bg-white"
        >
          <div className="flex flex-col gap-5 p-5 overflow-y-auto h-full">
            {filteredConfig.length === 0 && <div>No config values found</div>}

            {filteredConfig.map((filter) => {
              if (filter.dependsOn && values[filter.dependsOn.filter] !== filter.dependsOn.value) {
                return null;
              }

              return <FilterOptions filter={filter} key={filter.title} />;
            })}
          </div>
          <div className="flex flex-col w-full gap-2.5 mt-auto p-5 pr-15 md:pr-5">
            <Button icon={<SearchIcon />} type="submit">
              Search
            </Button>
            {filtersCount > 0 && (
              <Button onClick={resetForm} icon={<RefreshCcwIcon />} variant="secondary">
                Reset
              </Button>
            )}
          </div>
        </form>
      </FormProvider>
      <button
        onClick={() => onToggle((isOpen) => !isOpen)}
        className="absolute bottom-5 right-2.5 bg-slate-200 rounded-full size-10 flex items-center justify-center md:hidden"
      >
        <XIcon />
      </button>
    </SidebarContentWrapper>
  );
};

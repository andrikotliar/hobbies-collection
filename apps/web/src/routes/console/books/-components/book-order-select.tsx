import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import type z from 'zod';
import { AppForm } from '~/shared/components/form/app-form';
import { Loader } from '~/shared/components/ui/loader';
import { buildGetBookSeriesQueryOptions } from '~/shared/helpers/query-options/books.options';
import type { BookFormSchema } from '~/shared/schemas/book-form.schema';
import { api, queryKey } from '~/shared/services/api';
import type { MixedId } from '~/shared/types/mixed-id';

type BookOrderSelectProps = {
  currentId: MixedId;
  value: number | undefined | null;
};

export const BookOrderSelect = ({ currentId, value }: BookOrderSelectProps) => {
  const { watch } = useFormContext<z.infer<typeof BookFormSchema>>();

  const firstBookId = watch('firstBookId');

  const { data: series = [], isLoading } = useQuery(buildGetBookSeriesQueryOptions(firstBookId));

  return (
    <>
      <AppForm.AsyncSelect
        name="firstBookId"
        label="First book"
        optionsLoader={api.books.search}
        queryKeyParams={{ key: queryKey('books.search')[0], values: value }}
      />
      {isLoading && <Loader size={20} />}
      {firstBookId && !isLoading && (
        <AppForm.OrderSelect name="seriesOrder" currentId={currentId} list={series} />
      )}
    </>
  );
};

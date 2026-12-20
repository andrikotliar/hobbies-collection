import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import type z from 'zod';
import { Button } from '~/shared/components/controls/button';
import { TextInput } from '~/shared/components/controls/text-input';
import { AppForm } from '~/shared/components/form/app-form';
import { FieldLabel } from '~/shared/components/ui/field-label';
import { buildGetBookReadingOrdersQueryOptions } from '~/shared/helpers/query-options/books.options';
import { useDebouncedSearch } from '~/shared/hooks/use-debounced-search';
import type { BookFormSchema } from '~/shared/schemas/book-form.schema';

export const BookReadingOrderSelect = () => {
  const [search, setSearch] = useState('');

  const { data = [] } = useQuery(buildGetBookReadingOrdersQueryOptions(search));

  const { setValue } = useFormContext<z.infer<typeof BookFormSchema>>();

  const handleSearch = useDebouncedSearch(setSearch);

  const setReadingOrder = (currentValue: number, nextValue: number | null) => {
    if (!nextValue) {
      setValue('readingOrder', currentValue + 1);
      return;
    }

    setValue('readingOrder', (currentValue + nextValue) / 2);
  };

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel>Reading order</FieldLabel>
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
        <TextInput label="Search book" onChange={handleSearch} />
        <div className="my-5 bg-white rounded-md border border-slate-200">
          {data.map((book) => (
            <div className="flex justify-between gap-2 p-2 items-center border-b border-slate-200 last:border-b-0">
              <div className="text-sm">{book.title}</div>
              <div className="flex gap-3 items-center">
                <div className="size-8 flex items-center justify-center rounded-full bg-orange-200 text-sm">
                  {book.readingOrder}
                </div>
                <Button
                  variant="light"
                  size="small"
                  onClick={() => setReadingOrder(book.readingOrder, book.nextBookReadingOrder)}
                >
                  Read after
                </Button>
              </div>
            </div>
          ))}
        </div>
        <AppForm.TextInput label="Selected order" name="readingOrder" type="number" step={0.01} />
      </div>
    </div>
  );
};

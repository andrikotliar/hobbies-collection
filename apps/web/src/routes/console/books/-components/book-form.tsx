import {
  BookReadStatus,
  convertEnumValuesToOption,
  type ListOption,
} from '@hobbies-collection/shared';
import { useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { PencilIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import type z from 'zod';
import { BookOrderSelect } from '~/routes/console/books/-components/book-order-select';
import { getBookFormFullDefaultValues } from '~/routes/console/books/-configs/book-form-default-values';
import { Button } from '~/shared/components/controls/button';
import { AppForm } from '~/shared/components/form/app-form';
import { FieldLabel } from '~/shared/components/ui/field-label';
import { Loader } from '~/shared/components/ui/loader';
import { languageOptions } from '~/shared/configs/language-options-config';
import { useFormModal } from '~/shared/context/form-modal-context';
import { getFormTitle } from '~/shared/helpers/get-form-title';
import { getObjectsDiff } from '~/shared/helpers/get-objects-diff';
import { isNewItem } from '~/shared/helpers/is-new-item';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import { uploadImage } from '~/shared/helpers/upload-image';
import { BookFormSchema } from '~/shared/schemas/book-form.schema';
import { api, queryKey } from '~/shared/services/api';
import type { ApiResponse } from '~/shared/types/extract-params';
import type { FormComponentProps } from '~/shared/types/form-component-props';
import type { MixedId } from '~/shared/types/mixed-id';

export type BookFormInitialValue = Omit<
  ApiResponse<typeof api.books.getAdminList>['list'][number],
  'id'
> & {
  id: MixedId;
};

const bookReadStatusOptions = convertEnumValuesToOption(Object.values(BookReadStatus));

export const BookForm = ({ values }: FormComponentProps<BookFormInitialValue>) => {
  const { onClose } = useFormModal();
  const [isOrderEditing, setIsOrderEditing] = useState(false);
  const { data: initialData } = useSuspenseQuery(buildGetInitialDataQueryOptions());
  const { data: defaultValues, isLoading } = useQuery({
    queryKey: queryKey('books.getEditableBook', values.id),
    queryFn: async () => {
      if (isNewItem(values.id)) {
        return getBookFormFullDefaultValues();
      }

      const data = await api.books.getEditableBook({ params: { id: values.id } });

      return {
        ...data,
        id: values.id,
      };
    },
  });

  const { isPending, mutate } = useMutation({
    mutationFn: async (formData: z.infer<typeof BookFormSchema>) => {
      const imagePath = await uploadImage({
        image: formData.imagePath,
        title: formData.title,
        folder: 'books',
      });

      const input = {
        ...formData,
        imagePath,
      };

      if (!isNewItem(values.id)) {
        const diff = getObjectsDiff(defaultValues, input);

        if (!diff) {
          return;
        }

        return await api.books.updateBook({ params: { id: values.id }, input: diff });
      }

      return await api.books.createBook({ input });
    },
    onSuccess: onClose,
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('books.getList') },
        { queryKey: queryKey('books.getAdminList') },
        { queryKey: ['books.getEditableBook'] },
      ],
    },
  });

  const { mutateAsync: createNewPerson, isPending: isPeoplePending } = useMutation({
    mutationFn: async ({ value }: { value: string }): Promise<ListOption<number>> => {
      if (!value.length) {
        throw new Error('Name cannot be empty');
      }
      const result = await api.people.create({
        input: {
          name: value,
        },
      });

      return {
        value: result.id,
        label: result.name,
      };
    },
  });

  if (isLoading) {
    return <Loader size={20} minLoaderHight={500} />;
  }

  const isOrderSelectHidden =
    defaultValues?.readingOrder && defaultValues.readingOrder > 1 && !isOrderEditing;

  return (
    <AppForm
      defaultValues={defaultValues}
      schema={BookFormSchema}
      onSubmit={mutate}
      title={getFormTitle(values, 'Book')}
      isLoading={isPending}
    >
      <AppForm.TextInput name="title" label="Title" />
      <AppForm.FileInput name="imagePath" label="Cover" />
      <AppForm.RatingInput name="rating" label="Rating" size={3} />
      {isOrderSelectHidden ? (
        <div className="flex flex-col gap-1">
          <FieldLabel>Reading order</FieldLabel>
          <button
            className="cursor-pointer p-2.5 border flex gap-2 items-center justify-between border-slate-300 leading-4 rounded-lg bg-slate-100"
            onClick={() => setIsOrderEditing(true)}
          >
            <div>{defaultValues.readingOrder}</div>
            <PencilIcon size={15} />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <AppForm.AsyncSelect
            name="readingOrder"
            label="Reading order"
            optionsLoader={api.books.getReadingOrder}
            queryKeyParams={{ key: 'searchReadingOrder' }}
          />
          {isOrderEditing && (
            <div className="mt-auto">
              <Button icon={<XIcon />} onClick={() => setIsOrderEditing(false)} />
            </div>
          )}
        </div>
      )}
      <AppForm.Select name="genres" label="Genres" isMulti options={initialData.options.genres} />
      <AppForm.TextInput name="publicationYear" label="Publication year" type="number" />
      <AppForm.TextInput name="pagesNumber" label="Pages number" type="number" />
      <AppForm.AsyncSelect
        name="authors"
        label="Authors"
        optionsLoader={api.people.search}
        queryKeyParams={{ key: queryKey('people.search')[0], values: defaultValues?.authors }}
        isOptionsLoading={isPeoplePending}
        onCreateOption={(value) => createNewPerson({ value })}
        isMulti
      />
      <AppForm.Select name="originalLanguage" label="Original language" options={languageOptions} />
      <AppForm.Select name="status" label="Status" options={bookReadStatusOptions} />
      <BookOrderSelect currentId={values.id} value={defaultValues?.firstBookId} />
    </AppForm>
  );
};

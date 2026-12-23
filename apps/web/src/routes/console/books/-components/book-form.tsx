import { BookReadStatus, convertEnumValuesToOption } from '@hobbies-collection/shared';
import { useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { BookOrderSelect } from '~/routes/console/books/-components/book-order-select';
import { BookReadingOrderSelect } from '~/routes/console/books/-components/book-reading-order-select';
import { getBookFormFullDefaultValues } from '~/routes/console/books/-configs/book-form-default-values';
import { AppForm } from '~/shared/components/form/app-form';
import { Loader } from '~/shared/components/ui/loader';
import { languageOptions } from '~/shared/configs/language-options-config';
import { useFormModal } from '~/shared/context/form-modal-context';
import { getFormTitle } from '~/shared/helpers/get-form-title';
import { getObjectsDiff } from '~/shared/helpers/get-objects-diff';
import { isNewItem } from '~/shared/helpers/is-new-item';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import { uploadImage } from '~/shared/helpers/upload-image';
import { useCreatePerson } from '~/shared/hooks/use-create-person';
import { BookFormSchema, type BookFormValues } from '~/shared/schemas/book-form.schema';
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

const AuthorsSelect = () => {
  const { watch } = useFormContext<BookFormValues>();
  const { mutateAsync: createNewPerson, isPending: isPeoplePending } = useCreatePerson();

  const authors = watch('authors');

  return (
    <AppForm.AsyncSelect
      name="authors"
      label="Authors"
      optionsLoader={api.people.search}
      queryKeyParams={{ key: queryKey('people.search')[0], values: authors }}
      isOptionsLoading={isPeoplePending}
      onCreateOption={createNewPerson}
      isMulti
    />
  );
};

export const BookForm = ({ values }: FormComponentProps<BookFormInitialValue>) => {
  const { onClose } = useFormModal();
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
    mutationFn: async (formData: BookFormValues) => {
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
        { queryKey: queryKey('books.getEditableBook') },
      ],
    },
  });

  if (isLoading) {
    return <Loader size={20} minLoaderHight={500} />;
  }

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
      <BookReadingOrderSelect />
      <AppForm.Select name="genres" label="Genres" isMulti options={initialData.options.genres} />
      <AppForm.TextInput name="publicationYear" label="Publication year" type="number" />
      <AppForm.TextInput name="pagesNumber" label="Pages number" type="number" />
      <AuthorsSelect />
      <AppForm.Select name="originalLanguage" label="Original language" options={languageOptions} />
      <AppForm.Select name="status" label="Status" options={bookReadStatusOptions} />
      <BookOrderSelect currentId={values.id} value={defaultValues?.firstBookId} />
    </AppForm>
  );
};

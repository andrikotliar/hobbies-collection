import type z from 'zod';
import { useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FilmsSelect } from '~/routes/console/collections/-components/films-select';
import type { FormComponentProps } from '~/shared/types/form-component-props';
import { useFormModal } from '~/shared/context/form-modal-context';
import { mutateEntity } from '~/shared/helpers/mutate-entity';
import { api, queryKey } from '~/shared/services/api';
import { AppForm } from '~/shared/components/form/app-form';
import { getFormTitle } from '~/shared/helpers/get-form-title';
import { CollectionFormSchema } from '~/shared/schemas/collection-form.schema';
import { buildGetFilmsByCollectionQueryOptions } from '~/shared/helpers/query-options/films.options';

type Props = FormComponentProps<z.infer<typeof CollectionFormSchema>>;

export const CollectionForm = ({ values }: Props) => {
  const { onClose } = useFormModal();
  const { data: films } = useQuery(buildGetFilmsByCollectionQueryOptions(values.id));
  const defaultValues = useMemo(
    () => ({ ...values, films: films?.map(({ id, title }) => ({ filmId: id, title })) ?? [] }),
    [values, films],
  );

  const { mutateAsync, isPending } = useMutation({
    mutationFn: mutateEntity(api.collections.create, api.collections.update),
    onSuccess: onClose,
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('collections.getList') },
        { queryKey: queryKey('initialData.get') },
        { queryKey: queryKey('films.getByCollection') },
      ],
    },
  });

  return (
    <AppForm
      onSubmit={mutateAsync}
      defaultValues={defaultValues}
      title={getFormTitle(values, 'Collection')}
      schema={CollectionFormSchema}
      isLoading={isPending}
    >
      <AppForm.TextInput type="text" name="title" label="Title" />
      <AppForm.TextArea label="Description" name="description" />
      <FilmsSelect />
    </AppForm>
  );
};

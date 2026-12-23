import { useMutation, useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { getDefaultValues } from '~/routes/console/board-games/-helpers/get-default-values';
import { AppForm } from '~/shared/components/form/app-form';
import { Loader } from '~/shared/components/ui/loader';
import { useFormModal } from '~/shared/context/form-modal-context';
import { getFormTitle } from '~/shared/helpers/get-form-title';
import { getObjectsDiff } from '~/shared/helpers/get-objects-diff';
import { isNewItem } from '~/shared/helpers/is-new-item';
import { uploadImage } from '~/shared/helpers/upload-image';
import { useCreatePerson } from '~/shared/hooks/use-create-person';
import {
  BoardGameFormSchema,
  type BoardGameFormValues,
} from '~/shared/schemas/board-game-form.schema';
import { api, queryKey } from '~/shared/services/api';
import type { ApiResponse } from '~/shared/types/extract-params';
import type { FormComponentProps } from '~/shared/types/form-component-props';
import type { MixedId } from '~/shared/types/mixed-id';

export type InitialValue = Omit<
  ApiResponse<typeof api.boardGames.getGamesList>['list'][number],
  'id'
> & {
  id: MixedId;
};

const CreatorsSelect = () => {
  const { mutateAsync: createNewPerson, isPending: isPeoplePending } = useCreatePerson();
  const { watch } = useFormContext<BoardGameFormValues>();

  const creators = watch('creators');

  return (
    <AppForm.AsyncSelect
      name="creators"
      label="Creators"
      optionsLoader={api.people.search}
      queryKeyParams={{ key: queryKey('people.search')[0], values: creators }}
      isOptionsLoading={isPeoplePending}
      onCreateOption={createNewPerson}
      isMulti
    />
  );
};

export const BoardGameForm = ({ values }: FormComponentProps<InitialValue>) => {
  const { onClose } = useFormModal();

  const { data: defaultValues, isLoading } = useQuery({
    queryKey: queryKey('boardGames.getEditableGame', values.id),
    queryFn: async () => {
      if (isNewItem(values.id)) {
        return getDefaultValues();
      }

      const data = await api.boardGames.getEditableGame({ params: { id: values.id } });

      return {
        ...data,
        id: values.id,
      };
    },
  });

  const { isPending, mutate } = useMutation({
    mutationFn: async (formData: BoardGameFormValues) => {
      const imagePath = await uploadImage({
        image: formData.imagePath,
        title: formData.title,
        folder: 'board-games',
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

        return await api.boardGames.updateGame({ params: { id: values.id }, input: diff });
      }

      return await api.boardGames.createGame({ input });
    },
    onSuccess: onClose,
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('boardGames.getAdminList') },
        { queryKey: queryKey('boardGames.getEditableGame') },
      ],
    },
  });

  if (isLoading) {
    return <Loader size={20} minLoaderHight={500} />;
  }

  return (
    <AppForm
      onSubmit={mutate}
      schema={BoardGameFormSchema}
      title={getFormTitle(values, 'Board Game')}
      defaultValues={defaultValues}
      isLoading={isPending}
    >
      <AppForm.TextInput name="title" label="Title" />
      <AppForm.FileInput name="imagePath" label="Image" />
      <AppForm.RatingInput name="rating" size={3} />
      <AppForm.TextInput name="releaseYear" label="Release year" type="number" />
      <CreatorsSelect />
      <AppForm.AsyncSelect
        name="baseGameId"
        label="Base game"
        optionsLoader={api.boardGames.getBaseGames}
        queryKeyParams={{
          key: queryKey('boardGames.getBaseGames')[0],
          values: defaultValues?.baseGameId,
        }}
      />
    </AppForm>
  );
};

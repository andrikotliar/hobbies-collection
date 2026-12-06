import { getDefaultValues } from '~/routes/console/board-games/-helpers/get-default-values';
import { AppForm } from '~/shared/components/form/app-form';
import { getFormTitle } from '~/shared/helpers/get-form-title';
import { useCreatePerson } from '~/shared/hooks/use-create-person';
import { BoardGameFormSchema } from '~/shared/schemas/board-game-form.schema';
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

export const BoardGameForm = ({ values }: FormComponentProps<InitialValue>) => {
  const { mutateAsync: createNewPerson, isPending: isPeoplePending } = useCreatePerson();

  return (
    <AppForm
      onSubmit={(result) => console.log(result)}
      schema={BoardGameFormSchema}
      title={getFormTitle(values, 'Board Game')}
      defaultValues={getDefaultValues()}
    >
      <AppForm.TextInput name="title" label="Title" />
      <AppForm.FileInput name="imagePath" label="Image" />
      <AppForm.RatingInput name="rating" size={3} />
      <AppForm.TextInput name="releaseYear" label="Release year" type="number" />
      <AppForm.AsyncSelect
        name="creators"
        label="Creators"
        optionsLoader={api.people.search}
        queryKeyParams={{ key: queryKey('people.search')[0] }}
        isOptionsLoading={isPeoplePending}
        onCreateOption={createNewPerson}
        isMulti
      />
    </AppForm>
  );
};

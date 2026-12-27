import { PlusIcon } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type z from 'zod';
import { Button } from '~/shared/components/controls/button';
import { AppForm } from '~/shared/components/form/app-form';
import type { FilmFormSchema } from '~/shared/schemas/film-form.schema';

const insertParams = { shouldFocus: false };

const newItem = {
  url: '',
  order: 0,
  label: '',
};

export const TrailersSelect = () => {
  const { control, formState } = useFormContext<z.infer<typeof FilmFormSchema>>();

  const {
    fields: trailers,
    append: appendTrailer,
    insert: insertTrailer,
    remove: removeTrailer,
  } = useFieldArray({ control, name: 'trailers' });

  const handleInsertBefore = (index: number) => {
    insertTrailer(index, newItem, insertParams);
  };

  const handleInsertAfter = (index: number) => {
    insertTrailer(index + 1, newItem, insertParams);
  };

  return (
    <AppForm.Section label={`Trailers (${trailers.length})`}>
      <AppForm.ArrayWrapper
        onCreate={trailers.length > 0 ? undefined : () => appendTrailer(newItem)}
        createButtonLabel="Add trailer"
      >
        {trailers.length > 0 && (
          <div className="grid gap-5 xs:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
            {trailers.map((trailer, index) => (
              <div
                className="flex flex-col gap-2 bg-white p-2 rounded-xl border border-slate-400"
                key={trailer.id}
              >
                <AppForm.VideoInput
                  name={`trailers.${index}.url`}
                  onRemove={() => removeTrailer(index)}
                  error={formState.errors?.trailers?.[index]?.url?.message}
                />
                <AppForm.TextInput name={`trailers.${index}.label`} label="Label (optional)" />
                <div className="flex justify-between">
                  <Button variant="light" size="small" onClick={() => handleInsertBefore(index)}>
                    <PlusIcon size={16} />
                  </Button>
                  <Button variant="light" size="small" onClick={() => handleInsertAfter(index + 1)}>
                    <PlusIcon size={16} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AppForm.ArrayWrapper>
    </AppForm.Section>
  );
};

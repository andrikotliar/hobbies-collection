import { useFieldArray, useFormContext } from 'react-hook-form';
import type z from 'zod';
import { AppForm } from '~/shared/components/form/app-form';
import type { FilmFormSchema } from '~/shared/schemas/film-form.schema';

export const VideosSelect = () => {
  const { control, formState } = useFormContext<z.infer<typeof FilmFormSchema>>();

  const { fields, append, remove: removeTrailer } = useFieldArray({ control, name: 'videos' });

  return (
    <AppForm.Section label={`Videos (${fields.length})`}>
      <AppForm.ArrayWrapper
        onCreate={() => append({ label: '', url: '' }, { shouldFocus: false })}
        createButtonLabel="Add video"
      >
        {fields.length > 0 && (
          <div className="grid gap-5 xs:grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
            {fields.map((trailer, index) => (
              <div
                className="flex flex-col gap-2 bg-white p-2 rounded-xl border border-slate-400"
                key={trailer.id}
              >
                <AppForm.VideoInput
                  name={`videos.${index}.url`}
                  onRemove={() => removeTrailer(index)}
                  error={formState.errors?.videos?.[index]?.url?.message}
                />
                <AppForm.TextInput name={`videos.${index}.label`} label="Label" />
              </div>
            ))}
          </div>
        )}
      </AppForm.ArrayWrapper>
    </AppForm.Section>
  );
};

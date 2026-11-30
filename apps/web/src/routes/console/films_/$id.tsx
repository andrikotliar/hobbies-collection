import { useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import type z from 'zod';
import { GetAdminListQuerySchema } from '@hobbies-collection/shared';
import { isNewItem } from '~/shared/helpers/is-new-item';
import { getMixedId } from '~/shared/helpers/get-mixed-id';
import { FilmForm } from './-components/film-form';
import type { FilmFormSchema } from '~/shared/schemas/film-form.schema';
import { filmDefaultFormValues } from '~/shared/configs/film-default-form-values';
import { buildGetInitialDataQueryOptions } from '~/shared/helpers/query-options/initial-data.options';
import {
  buildGetAdminFilmDetailsQueryOptions,
  buildGetFilmDraftsQueryOptions,
} from '~/shared/helpers/query-options/films.options';
import { buildGetAllCollectionOptionsQueryOptions } from '~/shared/helpers/query-options/collections.options';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';

export const Route = createFileRoute('/console/films_/$id')({
  validateSearch: (search) => GetAdminListQuerySchema.parse(search),
  loaderDeps: ({ search }) => {
    return {
      search,
    };
  },
  loader: async ({ context: { queryClient }, params }) => {
    await queryClient.ensureQueryData(buildGetInitialDataQueryOptions());
    await queryClient.ensureQueryData(buildGetFilmDraftsQueryOptions(params.id));
    await queryClient.ensureQueryData(buildGetAllCollectionOptionsQueryOptions());

    if (!isNewItem(params.id)) {
      return await queryClient.ensureQueryData(
        buildGetAdminFilmDetailsQueryOptions(Number(params.id)),
      );
    }
  },
  component: PageContainer,
  staticData: {
    title: 'Films',
    backPath: '/console/films',
    preserveSearch: true,
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: buildMetaTitle(loaderData?.title ?? 'New film'),
      },
    ],
  }),
});

function PageContainer() {
  const { id } = Route.useParams();
  const { data: film } = useSuspenseQuery(buildGetAdminFilmDetailsQueryOptions(getMixedId(id)));

  const defaultValues = useMemo<z.infer<typeof FilmFormSchema>>(() => {
    if (film) {
      return {
        ...film,
        id: Number(id),
      };
    }

    return filmDefaultFormValues;
  }, [id, film]);

  return <FilmForm values={defaultValues} />;
}

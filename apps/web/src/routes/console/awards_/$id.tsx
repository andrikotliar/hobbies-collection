import { useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { AwardForm } from './-components/award-form';
import { getMixedId } from '~/shared/helpers/get-mixed-id';
import { getFormDefaultValues } from '~/routes/console/awards_/-helpers/get-award-default-form-values';
import { buildGetAwardQueryOptions } from '~/shared/helpers/query-options/awards.options';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';

export const Route = createFileRoute('/console/awards_/$id')({
  loader: async ({ params, context: { queryClient } }) => {
    return await queryClient.ensureQueryData(buildGetAwardQueryOptions(getMixedId(params.id)));
  },
  component: PageContainer,
  staticData: {
    title: 'Awards',
    backPath: '/console/awards',
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: buildMetaTitle(loaderData?.title ?? 'Awards'),
      },
    ],
  }),
});

function PageContainer() {
  const { id } = Route.useParams();

  const { data } = useSuspenseQuery(buildGetAwardQueryOptions(getMixedId(id)));

  const defaultValues = useMemo(() => {
    return getFormDefaultValues(data);
  }, [data]);

  return <AwardForm values={defaultValues} />;
}

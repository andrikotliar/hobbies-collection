import { createFileRoute } from '@tanstack/react-router';
import { Sessions } from '~/routes/console/sessions/-components/sessions';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';
import { buildGetUserSessionsQueryOptions } from '~/shared/helpers/query-options/users.options';

export const Route = createFileRoute('/console/sessions')({
  loader: async ({ context: { queryClient } }) => {
    await queryClient.ensureQueryData(buildGetUserSessionsQueryOptions());
  },
  component: Sessions,
  staticData: {
    title: 'Sessions',
    backPath: '/console',
  },
  head: () => ({
    meta: [
      {
        title: buildMetaTitle('Sessions'),
      },
    ],
  }),
});

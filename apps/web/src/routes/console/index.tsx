import { createFileRoute } from '@tanstack/react-router';
import { ConsoleRootMenu } from '~/shared/components/layout/console-root-menu';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';
import { buildGetAuthStateQueryOptions } from '~/shared/helpers/query-options/auth.options';

export const Route = createFileRoute('/console/')({
  loader: async ({ context: { queryClient } }) => {
    await queryClient.fetchQuery(buildGetAuthStateQueryOptions());
  },
  component: RouteComponent,
  staticData: {
    title: 'Console',
  },
  head: () => ({
    meta: [
      {
        title: buildMetaTitle('Console'),
      },
    ],
  }),
});

function RouteComponent() {
  return <ConsoleRootMenu />;
}

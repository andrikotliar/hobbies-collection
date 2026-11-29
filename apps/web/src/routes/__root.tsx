import { type QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext } from '@tanstack/react-router';
import { GlobalLayout } from '~/shared/components/layout/global-layout';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => void 0,
  component: () => <GlobalLayout />,
});

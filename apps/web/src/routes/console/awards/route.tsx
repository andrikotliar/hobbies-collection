import { CommonListQuerySchema } from '@hobbies-collection/shared';
import { mutationOptions, useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useCallback } from 'react';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';
import { buildGetAwardsBaseDataListQueryOptions } from '~/shared/helpers/query-options/awards.options';
import { api, queryKey } from '~/shared/services/api';

export const Route = createFileRoute('/console/awards')({
  validateSearch: (search) => CommonListQuerySchema.parse(search),
  loader: async ({ context: { queryClient }, location }) => {
    await queryClient.ensureQueryData(buildGetAwardsBaseDataListQueryOptions(location.search));
  },
  component: PageContainer,
  staticData: {
    title: 'Awards',
    backPath: '/console',
  },
  head: () => ({
    meta: [
      {
        title: buildMetaTitle('Awards'),
      },
    ],
  }),
});

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: (id: number) => api.awards.delete({ params: { id } }),
    meta: {
      invalidateQueries: { queryKey: queryKey('awards.getList') },
    },
  });
};

function PageContainer() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, isFetching } = useQuery(buildGetAwardsBaseDataListQueryOptions(search));

  const handleOnEdit = (id: number) => {
    navigate({
      to: '/console/awards/$id',
      params: {
        id: id.toString(),
      },
    });
  };

  const handlePageChange = (index: number) => {
    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex: index,
      }),
    });
  };

  const handleSearch = useCallback((value: string) => {
    navigate({
      search: (prev) => ({
        ...prev,
        q: value,
        pageIndex: 0,
      }),
    });
  }, []);

  return (
    <ConsolePageList
      data={data}
      onSearch={handleSearch}
      getDeleteMutationOptions={getDeleteMutationOptions}
      onEdit={(data) => handleOnEdit(data.id)}
      isFetching={isFetching}
      onNavigateToForm="/console/awards/$id"
      createItemTitle="New award"
      onPageChange={handlePageChange}
    />
  );
}

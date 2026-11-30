import { useCallback } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { mutationOptions, useQuery } from '@tanstack/react-query';
import { CommonListQuerySchema } from '@hobbies-collection/shared';
import { getEmptyFormValues } from '~/shared/helpers/get-empty-form-values';
import type { Input } from '~/shared/types/extract-params';
import { api, queryKey } from '~/shared/services/api';
import { withFormModal } from '~/shared/helpers/with-form-modal';
import { useFormModal } from '~/shared/context/form-modal-context';
import { ConsolePageList } from '~/shared/components/layout/console-page-list';
import { CountryForm } from './-components/country-form';
import { buildGetCountriesListQueryOptions } from '~/shared/helpers/query-options/countries.options';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';

const countryDefaultValues = getEmptyFormValues<Input<typeof api.countries.create>>({
  title: '',
});

export const Route = createFileRoute('/console/countries')({
  validateSearch: (search) => CommonListQuerySchema.parse(search),
  loader: async ({ context: { queryClient }, location }) => {
    return await queryClient.ensureQueryData(buildGetCountriesListQueryOptions(location.search));
  },
  component: withFormModal(CountryForm, PageContainer),
  staticData: {
    title: 'Countries',
    backPath: '/console',
  },
  head: () => ({
    meta: [
      {
        title: buildMetaTitle('Countries'),
      },
    ],
  }),
});

const getDeleteMutationOptions = () => {
  return mutationOptions({
    mutationFn: (id: number) => api.countries.delete({ params: { id } }),
    meta: {
      invalidateQueries: [
        { queryKey: queryKey('countries.getList') },
        { queryKey: queryKey('initialData.get') },
      ],
    },
  });
};

function PageContainer() {
  const search = Route.useSearch();
  const { data, isFetching } = useQuery(buildGetCountriesListQueryOptions(search));
  const { onOpen } = useFormModal();
  const navigate = Route.useNavigate();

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
      getDeleteMutationOptions={getDeleteMutationOptions}
      onEdit={onOpen}
      isFetching={isFetching}
      onCreate={() => onOpen(countryDefaultValues)}
      onSearch={handleSearch}
      onPageChange={handlePageChange}
    />
  );
}

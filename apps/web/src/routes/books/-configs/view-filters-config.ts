import type { SortingOrder, TBookReadStatus } from '@hobbies-collection/shared';

type ConfigItem = {
  label: string;
  search: {
    status: TBookReadStatus;
    orderKey: string;
    order: SortingOrder;
  };
};

export const viewFiltersConfig: ConfigItem[] = [
  {
    label: 'Planned',
    search: {
      status: 'PLANNED',
      orderKey: 'readingOrder',
      order: 'asc',
    },
  },
  {
    label: 'Finished',
    search: {
      status: 'READ',
      orderKey: 'publicationYear',
      order: 'desc',
    },
  },
];

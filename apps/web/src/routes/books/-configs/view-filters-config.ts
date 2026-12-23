import type { SortingOrder, TBookReadStatus } from '@hobbies-collection/shared';

export type BookViewSearchConfig = {
  status: TBookReadStatus;
  orderKey: string;
  order: SortingOrder;
};

type Config = Record<
  TBookReadStatus,
  {
    label: string;
    search: {
      status: TBookReadStatus;
      orderKey: string;
      order: SortingOrder;
    };
  }
>;

export const viewFiltersConfig: Config = {
  PLANNED: {
    label: 'Planned',
    search: {
      status: 'PLANNED',
      orderKey: 'readingOrder',
      order: 'asc',
    },
  },
  READ: {
    label: 'Finished',
    search: {
      status: 'READ',
      orderKey: 'publicationYear',
      order: 'desc',
    },
  },
};

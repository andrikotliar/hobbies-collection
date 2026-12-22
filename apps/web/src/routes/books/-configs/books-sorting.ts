import type { ListOption } from '@hobbies-collection/shared';

export const booksSorting: ListOption<string>[] = [
  {
    label: 'Publication order',
    value: 'publicationYear',
  },
  {
    label: 'Updated At',
    value: 'updatedAt',
  },
  {
    label: 'Title',
    value: 'title',
  },
  {
    label: 'Reading order',
    value: 'readingOrder',
  },
];

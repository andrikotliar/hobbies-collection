import type { ListOption } from '@hobbies-collection/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '~/shared/services/api';

export const useCreatePerson = () => {
  return useMutation({
    mutationFn: async (value: string): Promise<ListOption<number>> => {
      if (!value.length) {
        throw new Error('Name cannot be empty');
      }
      const result = await api.people.create({
        input: {
          name: value,
        },
      });

      return {
        value: result.id,
        label: result.name,
      };
    },
  });
};

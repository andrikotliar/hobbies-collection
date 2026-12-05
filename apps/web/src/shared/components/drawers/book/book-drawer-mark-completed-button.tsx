import { useMutation } from '@tanstack/react-query';
import { CheckCircle2Icon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/shared/components/controls/button';
import { ConfirmModal } from '~/shared/components/modals/confirm-modal';
import { api, queryKey } from '~/shared/services/api';

type Props = { id: number; title: string };

export const BookDrawerMarkCompletedButton = ({ id, title }: Props) => {
  const [confirmationData, setConfirmationData] = useState<number | null>(null);

  const mutation = useMutation({
    mutationFn: async (id: number) => {
      await api.books.markCompleted({ params: { id } });
    },
    onSuccess: () => {
      setConfirmationData(null);
    },
    meta: {
      invalidateQueries: [
        {
          queryKey: queryKey('books.getList'),
        },
        { queryKey: queryKey('books.getBook', id.toString()) },
      ],
    },
  });

  return (
    <div className="mt-auto">
      <Button
        variant="secondary"
        onClick={() => setConfirmationData(id)}
        fitWidth
        icon={<CheckCircle2Icon />}
      >
        Mark completed
      </Button>
      <ConfirmModal
        data={confirmationData}
        onClose={() => setConfirmationData(null)}
        onConfirm={mutation.mutate}
        isPending={mutation.isPending}
        title={`Mark "${title}" as completed?`}
      />
    </div>
  );
};

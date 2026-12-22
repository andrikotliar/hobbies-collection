import { useState } from 'react';
import { PlayIcon } from 'lucide-react';
import { TrailersPlaylist } from './film-drawer-trailers-playlist';
import type { ApiResponse } from '~/shared/types/extract-params';
import type { api } from '~/shared/services/api';
import { Modal } from '~/shared/components/modals/modal';

type Props = {
  data: ApiResponse<typeof api.films.getById>['trailers'];
};

export const TrailersButton = ({ data }: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleClose = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <button
        className="w-full md:w-96 relative bg-white flex items-center cursor-pointer justify-center gap-1 rounded-lg p-2.5 transition-transform active:scale-95"
        title="Play trailer"
        onClick={() => setIsModalOpen(true)}
      >
        <PlayIcon className="fill-white size-5" />
        <span className="font-stretch-condensed text-base uppercase">
          Trailer{data.length > 1 && 's'}
        </span>
      </button>
      <Modal isOpen={isModalOpen} onClose={handleClose}>
        <Modal.Content withPaddings={false} size="video" theme="dark">
          <TrailersPlaylist trailers={data} />
          <Modal.CloseButton onClick={handleClose} />
        </Modal.Content>
      </Modal>
    </>
  );
};

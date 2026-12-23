import type { BoardGameResponse } from '@hobbies-collection/shared';
import { LayersPlusIcon } from 'lucide-react';
import { AppImage } from '~/shared/components/ui/app-image';

type Props = {
  data: BoardGameResponse['expansions'];
};

export const Expansions = ({ data }: Props) => {
  return (
    <div className="text-white">
      <div className="flex items-center gap-1 text-xs uppercase shrink-0 tracking-tight mb-2">
        <div className="-rotate-10 [&>svg]:size-4.5">
          <LayersPlusIcon />
        </div>
        <span>Expansions</span>
      </div>
      <div className="flex gap-5 overflow-x-auto pb-5 scrollbar-none">
        {data.map((expansion) => (
          <div key={expansion.title} className="w-40 shrink-0">
            <div className="aspect-square rounded-xl overflow-hidden">
              <AppImage src={expansion.imagePath} />
            </div>
            <h4 className="font-semibold font-stretch-condensed">{expansion.title}</h4>
            <div className="text-sm">{expansion.releaseYear}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

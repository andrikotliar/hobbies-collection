import type { BoardGameResponse } from '@hobbies-collection/shared';
import { Calendar1Icon, UserRoundPenIcon } from 'lucide-react';
import { BoardGameSkeleton } from '~/shared/components/drawers/board-game/-components/board-game-skeleton';
import { Expansions } from '~/shared/components/drawers/board-game/-components/expansions';
import { LinksGroup } from '~/shared/components/layout/links-group';
import { DataLink } from '~/shared/components/links/data-link';
import { AppImage } from '~/shared/components/ui/app-image';
import { Drawer } from '~/shared/components/ui/drawer';
import { Rating } from '~/shared/components/ui/rating';
import { SummaryBlock } from '~/shared/components/ui/summary-block';

type Props = {
  data?: BoardGameResponse;
  isLoading: boolean;
  onCloseNavigation: VoidFunction;
};

const getDataConfig = (game: BoardGameResponse) => {
  const config = [
    {
      label: 'Release year',
      icon: <Calendar1Icon />,
      value: (
        <DataLink to="/board-games" query={{ releaseYear: game.releaseYear }}>
          {game.releaseYear}
        </DataLink>
      ),
    },
    {
      label: 'Creators',
      icon: <UserRoundPenIcon />,
      value: (
        <LinksGroup
          query={(item) => ({ creatorIds: [item.id] })}
          items={game.creators.map((creator) => ({ id: creator.id, title: creator.name }))}
          basePath="/board-games"
        />
      ),
      hidden: game.creators.length === 0,
    },
  ];

  return config.filter((item) => !item.hidden);
};

export const BoardGameDrawer = ({ data, isLoading, onCloseNavigation }: Props) => {
  return (
    <Drawer isOpen onClose={onCloseNavigation} maxWidth={420}>
      {isLoading && <BoardGameSkeleton />}
      {data && (
        <div className="min-h-screen overflow-x-hidden overflow-y-auto flex flex-col p-5 bg-indigo-900">
          <Rating value={data.rating} linkTo="/board-games" />
          <h3 className="text-4xl font-stretch-ultra-condensed font-bold text-white">
            {data.title}
          </h3>
          <div className="mt-5 flex flex-col gap-5">
            <div className="rounded-xl overflow-hidden aspect-square border border-white">
              <AppImage src={data.imagePath} />
            </div>
            {getDataConfig(data).map((item) => (
              <SummaryBlock key={item.label} label={item.label} icon={item.icon}>
                {item.value}
              </SummaryBlock>
            ))}
            {data.expansions.length > 0 && <Expansions data={data.expansions} />}
          </div>
        </div>
      )}
    </Drawer>
  );
};

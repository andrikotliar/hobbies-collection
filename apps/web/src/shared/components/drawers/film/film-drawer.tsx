import { Drawer } from '~/shared/components/ui/drawer';
import { FilmDrawerSummarySection } from './film-drawer-summary-section';
import { FilmDrawerCastAndCrew } from './film-drawer-cast-and-crew';
import { FilmDrawerAwards } from './film-drawer-awards';
import { FilmDrawerPageSkeleton } from '~/shared/components/drawers/film/film-drawer-page-skeleton';
import { VisibleSection } from '~/shared/components/layout/visible-section';
import type { FilmResponse } from '@hobbies-collection/shared';

type Props = {
  data?: FilmResponse;
  isLoading?: boolean;
  onCloseNavigation: VoidFunction;
};

export const FilmDrawer = ({ data, isLoading = false, onCloseNavigation }: Props) => {
  return (
    <Drawer isOpen onClose={onCloseNavigation} maxWidth={940}>
      {isLoading && <FilmDrawerPageSkeleton />}

      {data && (
        <div className="flex flex-col text-black">
          <FilmDrawerSummarySection film={data} />
          <div className="bg-white overflow-hidden relative">
            <VisibleSection data={data.castAndCrew} component={FilmDrawerCastAndCrew} />
            <VisibleSection data={data.awards} component={FilmDrawerAwards} />
          </div>
        </div>
      )}
    </Drawer>
  );
};

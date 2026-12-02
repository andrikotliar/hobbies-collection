import type { ApiResponse } from '~/shared/types/extract-params';
import { Link, useSearch } from '@tanstack/react-router';
import type { api } from '~/shared/services/api';
import { EventPoster } from '~/routes/films/-components/event-poster';
import { EventBanner } from '~/routes/films/-components/event-banner';

type Props = {
  data?: ApiResponse<typeof api.films.getList>;
};

export const CurrentEvents = ({ data }: Props) => {
  const search = useSearch({ from: '/films' });

  if (!data?.events.length && !data?.anniversaryImagePath) {
    return null;
  }

  const shouldShowReset = search.collectionId || search.releasedThisDay;

  return (
    <div className="flex items-start gap-5 p-1 overflow-x-auto">
      {shouldShowReset && (
        <Link className="relative w-20 mr-5" to="/films">
          <div className="absolute top-0 -right-5 w-0.5 h-20 bg-slate-100" />
          <div className="flex items-center justify-center text-white size-20 bg-linear-45 from-sky-900 to-sky-600 rounded-full border-2 border-white ring-2 ring-sky-600">
            {data.allFilmsCount}
          </div>
          <div className="text-sm text-center mt-1">All films</div>
        </Link>
      )}
      {data.anniversaryImagePath && (
        <EventPoster
          posterPath={data.anniversaryImagePath}
          title="Anniversaries"
          search={{ releasedThisDay: true }}
          isSelected={search.releasedThisDay}
        />
      )}
      {data.events.map((event) => {
        return <EventBanner event={event} key={event.id} selectedEventId={search.collectionId} />;
      })}
    </div>
  );
};

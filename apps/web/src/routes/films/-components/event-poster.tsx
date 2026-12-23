import { Link } from '@tanstack/react-router';
import clsx from 'clsx';
import type { QueryParams } from '~/shared/types/extract-params';
import type { api } from '~/shared/services/api';
import { AppImage } from '~/shared/components/ui/app-image';

type Props = {
  isSelected?: boolean;
  posterPath: string | null;
  title: string;
  subTitle?: string | null;
  search: QueryParams<typeof api.films.getList>;
  afterTitle?: string;
};

export const EventPoster = ({
  posterPath,
  isSelected = false,
  title,
  subTitle,
  search,
  afterTitle,
}: Props) => {
  return (
    <Link
      to="/films"
      search={search}
      className="relative group flex flex-col items-center max-w-24"
    >
      <div
        className={clsx(
          'relative size-20 rounded-full overflow-hidden border-2 border-white ring-sky-600 w-20',
          isSelected ? 'ring-4' : 'ring-2',
        )}
      >
        <div className="absolute top-0 left-0 w-full h-full bg-black/30 z-2" />
        <AppImage src={posterPath} className="transition-transform group-hover:scale-110" />
      </div>
      <div className="group-hover:text-sky-600 text-xs mt-1 text-center">
        {subTitle} {title} {afterTitle}
      </div>
    </Link>
  );
};

import clsx from 'clsx';
import { Link, useLocation } from '@tanstack/react-router';
import type { FileRoutesByTo } from '~/routeTree.gen';
import { AppImage } from '~/shared/components/ui/app-image';
import { GridSkeleton } from '~/shared/components/layout/grid-skeleton';

type GenericItem = {
  [key: string]: any;
  id: number;
  title: string;
  imagePath?: string | null;
  sequenceNum?: number;
  year: string | number;
  upcoming?: boolean;
};

type PageGridProps<TData extends GenericItem> = {
  data: TData[];
  isFetching: boolean;
  itemLinkTo: keyof FileRoutesByTo;
  onUpcomingItemClick?: (item: TData) => void;
};

const gridItemClassNames = clsx('relative block w-full group');

const ItemComponent = <TData extends GenericItem>({
  item,
  itemLinkTo,
  children,
  onUpcomingItemClick,
  search,
}: Pick<PageGridProps<TData>, 'itemLinkTo' | 'onUpcomingItemClick'> & {
  item: TData;
  children?: React.ReactNode;
  search?: Record<string, unknown>;
}) => {
  if (item.upcoming && onUpcomingItemClick) {
    return (
      <button className={gridItemClassNames} onClick={() => onUpcomingItemClick(item)}>
        {children}
      </button>
    );
  }

  return (
    <Link to={itemLinkTo} className={gridItemClassNames} params={{ id: item.id }} search={search}>
      {children}
    </Link>
  );
};

export const PageGrid = <TData extends GenericItem>({
  data,
  isFetching,
  itemLinkTo,
}: PageGridProps<TData>) => {
  const location = useLocation();

  if (isFetching) {
    return <GridSkeleton />;
  }

  if (!data.length) {
    return (
      <div className="text-slate-400 text-lg font-bold w-full flex items-center justify-center uppercase rounded-lg bg-slate-100 grow">
        No items
      </div>
    );
  }

  return (
    <div className="responsive-grid">
      {data.map((item) => (
        <ItemComponent itemLinkTo={itemLinkTo} item={item} key={item.id} search={location.search}>
          <div className="relative w-full aspect-10/16 rounded-lg overflow-hidden bg-slate-100">
            {item.sequenceNum && (
              <div className="text-sm absolute top-1.75 left-1.75 flex items-center justify-center bg-white w-7 h-7 rounded-full shadow-sm">
                {item.sequenceNum}
              </div>
            )}
            {item.upcoming && (
              <div className="text-white text-xs absolute top-0 left-0 bg-red-400 w-full z-8 uppercase p-1.75 text-center">
                Upcoming
              </div>
            )}
            <AppImage src={item.imagePath} alt={item.title} />
          </div>
          <h3 className="text-center font-normal text-sm leading-4 transition-colors my-1.25 group-hover:text-sky-600">
            {item.title}
          </h3>
          <p className="text-center text-xs text-slate-400">{item.year}</p>
        </ItemComponent>
      ))}
    </div>
  );
};

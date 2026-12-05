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
  sequenceNumber?: number | null;
  year?: string | number | null;
};

type PageGridProps<TData extends GenericItem> = {
  data: TData[];
  isFetching: boolean;
  itemLinkTo: keyof FileRoutesByTo;
  clickableParams?: {
    isClickable: (item: TData) => boolean;
    onClick: (item: TData) => void;
  };
  itemBanner?: {
    label: string;
    styles: `text-${string} bg-${string}-${number}`;
    isVisible: (item: TData) => boolean;
  };
};

const gridItemClassNames = clsx('relative flex flex-col w-full group cursor-pointer');

const ItemComponent = <TData extends GenericItem>({
  item,
  itemLinkTo,
  children,
  clickableParams,
  search,
}: Pick<PageGridProps<TData>, 'itemLinkTo' | 'clickableParams'> & {
  item: TData;
  children?: React.ReactNode;
  search?: Record<string, unknown>;
}) => {
  if (clickableParams?.isClickable(item)) {
    return (
      <button className={gridItemClassNames} onClick={() => clickableParams.onClick(item)}>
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
  itemBanner,
  clickableParams,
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
        <ItemComponent
          itemLinkTo={itemLinkTo}
          item={item}
          key={item.id}
          search={location.search}
          clickableParams={clickableParams}
        >
          <div className="relative w-full aspect-10/16 rounded-lg overflow-hidden bg-slate-100">
            {item.sequenceNumber && (
              <div className="text-sm absolute top-1.75 left-1.75 flex items-center justify-center bg-white size-7 rounded-full shadow-md z-9">
                {item.sequenceNumber}
              </div>
            )}
            {itemBanner?.isVisible(item) && (
              <div
                className={clsx(
                  'text-xs absolute top-0 left-0 w-full z-8 uppercase p-1.75 text-center',
                  itemBanner.styles,
                )}
              >
                {itemBanner.label}
              </div>
            )}
            <AppImage src={item.imagePath} alt={item.title} />
          </div>
          <h3 className="text-center font-normal text-sm leading-4 transition-colors my-1.25 group-hover:text-sky-600">
            {item.title}
          </h3>
          {item.year !== null && <p className="text-center text-xs text-slate-400">{item.year}</p>}
        </ItemComponent>
      ))}
    </div>
  );
};

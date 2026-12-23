import { Link, useLocation, type ParsedLocation } from '@tanstack/react-router';
import type { FileRoutesByTo } from '~/routeTree.gen';
import clsx from 'clsx';

export type PageTopNavigationNavItem = {
  to: keyof FileRoutesByTo;
  title: string;
  icon: React.ReactNode;
  isActive?: boolean;
};

type PageTopNavigation = {
  getLinks: (location: ParsedLocation) => PageTopNavigationNavItem[];
};

const isActive = (location: ParsedLocation, link: PageTopNavigationNavItem) => {
  return location.pathname === link.to || link.isActive;
};

export const PageTopNavigation = ({ getLinks }: PageTopNavigation) => {
  const location = useLocation();

  return (
    <div className="w-full xl:w-fit flex items-center uppercase font-stretch-condensed">
      {getLinks(location).map((link) => (
        <Link
          to={link.to}
          key={link.to}
          className={clsx(
            'grow text-xs xl:grow-0 xl:text-sm flex items-center justify-center gap-1 transition-colors text-center h-10 w-50',
            'border-l border-t border-b last:border-r border-sky-600',
            'first:rounded-tl-lg first:rounded-bl-lg last:rounded-tr-lg last:rounded-br-lg',
            isActive(location, link)
              ? 'bg-sky-600 text-white'
              : 'hover:bg-sky-100 text-sky-600 bg-white',
          )}
        >
          {link.icon}
          <span>{link.title}</span>
        </Link>
      ))}
    </div>
  );
};

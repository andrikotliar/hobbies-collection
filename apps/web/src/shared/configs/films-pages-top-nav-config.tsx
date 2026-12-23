import type { ParsedLocation } from '@tanstack/react-router';
import { ChartPieIcon, FilmIcon, VideoIcon } from 'lucide-react';
import type { PageTopNavigationNavItem } from '~/shared/components/layout/page-top-navigation';

const filmsIndexPathRegex = /^\/films(?:\/\d+)?$/;

export const getFilmsPagesTopNavConfig = (location: ParsedLocation): PageTopNavigationNavItem[] => [
  {
    to: '/films',
    title: 'Films',
    icon: <FilmIcon />,
    isActive: filmsIndexPathRegex.test(location.pathname),
  },
  {
    to: '/films/stats',
    title: 'Statistic',
    icon: <ChartPieIcon />,
  },
  {
    to: '/films/videos',
    title: 'Videos',
    icon: <VideoIcon />,
  },
];

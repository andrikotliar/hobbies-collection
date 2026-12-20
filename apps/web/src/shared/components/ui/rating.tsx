import { Link } from '@tanstack/react-router';
import { StarIcon } from 'lucide-react';
import clsx from 'clsx';
import type { FileRoutesByTo } from '~/routeTree.gen';

type Props = {
  value: number;
  linkTo: keyof FileRoutesByTo;
  size?: number;
};

export const Rating = ({ value, linkTo, size = 28 }: Props) => {
  return (
    <Link className="flex gap-1" to={linkTo} search={{ rating: value }}>
      {Array.from({ length: 3 }, (_, index) => (
        <StarIcon
          key={index}
          className={clsx('fill-amber-100 stroke-amber-100 opacity-70', {
            'opacity-100 fill-amber-500 stroke-amber-500': index <= value - 1,
          })}
          size={size}
        />
      ))}
    </Link>
  );
};

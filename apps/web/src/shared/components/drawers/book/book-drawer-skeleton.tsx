import { BookIcon, BookOpenIcon, Calendar1Icon, StarIcon, UserRoundPenIcon } from 'lucide-react';
import { BookDrawerContentWrapper } from '~/shared/components/drawers/book/book-drawer-content-wrapper';
import { SkeletonBlock } from '~/shared/components/ui/skeleton-block';
import { SummaryBlock } from '~/shared/components/ui/summary-block';

const dataConfigSkeleton = [
  {
    label: 'Publication year',
    icon: <Calendar1Icon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
  {
    label: 'Pages',
    icon: <BookOpenIcon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
  {
    label: 'Genres',
    icon: <BookIcon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
  {
    label: 'Authors',
    icon: <UserRoundPenIcon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
];

export const BookDrawerSkeleton = () => {
  return (
    <div className="min-h-screen flex flex-col p-5 bg-slate-800">
      <div className="flex gap-1 mb-1">
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
      </div>
      <SkeletonBlock height="40px" width="60%" />
      <div className="my-5">
        <SkeletonBlock width="100%" height="548px" />
      </div>
      <BookDrawerContentWrapper>
        {dataConfigSkeleton.map((item) => (
          <SummaryBlock key={item.label} label={item.label} icon={item.icon} hasPadding={false}>
            {item.content}
          </SummaryBlock>
        ))}
      </BookDrawerContentWrapper>
    </div>
  );
};

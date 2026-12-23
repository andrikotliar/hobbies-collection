import { Calendar1Icon, StarIcon, UserRoundPenIcon } from 'lucide-react';
import { SkeletonBlock } from '~/shared/components/ui/skeleton-block';
import { SummaryBlock } from '~/shared/components/ui/summary-block';

const dataConfigSkeleton = [
  {
    label: 'Release year',
    icon: <Calendar1Icon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
  {
    label: 'Creators',
    icon: <UserRoundPenIcon />,
    content: <SkeletonBlock width="100%" height="40px" />,
  },
];

export const BoardGameSkeleton = () => {
  return (
    <div className="min-h-screen overflow-x-hidden overflow-y-auto flex flex-col p-5 bg-indigo-900">
      <div className="flex gap-1 mb-1">
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
        <StarIcon className="size-7 fill-gray-100 stroke-gray-100" />
      </div>
      <SkeletonBlock height="40px" width="60%" />
      <div className="mt-5 flex flex-col gap-5">
        <div className="w-full aspect-square">
          <SkeletonBlock height="100%" width="100%" />
        </div>
        {dataConfigSkeleton.map((item) => (
          <SummaryBlock key={item.label} label={item.label} icon={item.icon} hasPadding={false}>
            {item.content}
          </SummaryBlock>
        ))}
      </div>
    </div>
  );
};

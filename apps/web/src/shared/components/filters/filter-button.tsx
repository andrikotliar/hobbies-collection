import { FilterIcon } from 'lucide-react';

type Props = {
  onClick: VoidFunction;
  filterCount?: number;
};

export const FilterButton = ({ onClick, filterCount = 0 }: Props) => {
  return (
    <button
      className="max-md:hidden relative flex bg-white px-5 py-2.5 rounded-lg border border-slate-300 overflow-hidden"
      onClick={onClick}
    >
      <FilterIcon size={20} />
      <div className="size-5 text-white bg-amber-700 text-xs rounded-bl-lg leading-5 absolute top-0 right-0">
        {filterCount}
      </div>
    </button>
  );
};

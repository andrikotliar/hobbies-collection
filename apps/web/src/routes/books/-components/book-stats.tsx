import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  viewFiltersConfig,
  type BookViewSearchConfig,
} from '~/routes/books/-configs/view-filters-config';
import { buildGetBookStatsQueryOptions } from '~/shared/helpers/query-options/books.options';

type StatViewProps = { value: number; label: string; total: number; search: BookViewSearchConfig };

const getPercentageValue = (total: number, value: number) => {
  if (total === 0) {
    return 0;
  }
  return Math.floor((value / total) * 100);
};

const StatView = ({ value, label, total, search }: StatViewProps) => {
  const percentage = getPercentageValue(total, value);
  return (
    <Link to="/books" search={search}>
      <div
        className="size-15 rounded-full  flex items-center justify-center"
        style={{
          background: `conic-gradient(#0084d1 ${percentage}%, #cad5e2 ${percentage}%)`,
        }}
      >
        <div className="size-13 bg-white rounded-full flex items-center justify-center text-sky-600">
          {percentage}%
        </div>
      </div>
      <div className="text-sm font-semibold text-sky-600">{label}</div>
    </Link>
  );
};

export const BookStats = () => {
  const { data } = useSuspenseQuery(buildGetBookStatsQueryOptions());

  const total = data.reduce((acc, cur) => acc + cur.count, 0);

  return (
    <div className="flex gap-5">
      {data.map((stat) => {
        const config = viewFiltersConfig[stat.status];
        return (
          <StatView
            key={stat.status}
            label={config.label}
            value={stat.count}
            total={total}
            search={config.search}
          />
        );
      })}
    </div>
  );
};

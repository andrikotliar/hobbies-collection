import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { DonutChart } from '~/shared/components/ui/donut-chart';
import { useMemo } from 'react';
import { buildGetFilmsStatsQueryOptions } from '~/shared/helpers/query-options/films.options';
import { buildMetaTitle } from '~/shared/helpers/build-meta-title';
import { PageTopNavigation } from '~/shared/components/layout/page-top-navigation';
import { getFilmsPagesTopNavConfig } from '~/shared/configs/films-pages-top-nav-config';

export const Route = createFileRoute('/films_/stats')({
  component: RouteComponent,
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(buildGetFilmsStatsQueryOptions());
  },
  head: () => ({
    meta: [{ title: buildMetaTitle('Films Statistic') }],
  }),
});

function RouteComponent() {
  const { data } = useSuspenseQuery(buildGetFilmsStatsQueryOptions());

  const charts = useMemo(() => {
    return Object.keys(data.stats).map((key) => ({
      block: key,
      stats: data.stats[key as keyof typeof data.stats],
    }));
  }, [data]);

  return (
    <div className="w-full p-5">
      <PageTopNavigation getLinks={getFilmsPagesTopNavConfig} />
      <div className="grid gap-5 mt-5 grid-cols-[repeat(auto-fit,minmax(280px,1fr))] sm:grid-cols-[repeat(auto-fit,minmax(500px,1fr))]">
        {charts.map((chart) => (
          <DonutChart
            data={chart.stats}
            title={chart.block}
            total={data.filmsTotal}
            key={chart.block}
          />
        ))}
      </div>
    </div>
  );
}

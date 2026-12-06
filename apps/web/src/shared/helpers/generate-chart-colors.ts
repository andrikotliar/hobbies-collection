import clsx from 'clsx';

export const CHART_COLORS = [
  {
    fill: clsx('fill-sky-600'),
    bg: clsx('bg-sky-600'),
  },
  {
    fill: clsx('fill-emerald-300'),
    bg: clsx('bg-emerald-300'),
  },
  {
    fill: clsx('fill-red-300'),
    bg: clsx('bg-red-300'),
  },
  {
    fill: clsx('fill-purple-400'),
    bg: clsx('bg-purple-400'),
  },
  {
    fill: clsx('fill-amber-400'),
    bg: clsx('bg-amber-400'),
  },
  {
    fill: clsx('fill-pink-400'),
    bg: clsx('bg-pink-400'),
  },
  {
    fill: clsx('fill-fuchsia-200'),
    bg: clsx('bg-fuchsia-200'),
  },
  {
    fill: clsx('fill-cyan-200'),
    bg: clsx('bg-cyan-200'),
  },
  {
    fill: clsx('fill-lime-300'),
    bg: clsx('bg-lime-300'),
  },
  {
    fill: clsx('fill-orange-200'),
    bg: clsx('bg-orange-200'),
  },
] as const;

export const generateChartColors = (count: number) => {
  return Array.from({ length: count }, (_, index) => {
    if (CHART_COLORS[index]) {
      const color = CHART_COLORS[index];

      return color;
    }

    return {
      fill: clsx('fill-slate-300'),
      bg: clsx('fill-slate-300'),
    };
  });
};

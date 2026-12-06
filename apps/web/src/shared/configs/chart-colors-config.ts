import clsx from 'clsx';

export const chartColorsConfig = [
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

export const defaultChartColorConfig = {
  fill: clsx('fill-slate-400'),
  bg: clsx('bg-slate-400'),
};

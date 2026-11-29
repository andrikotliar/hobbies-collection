import { getPluralWord } from '~/shared/helpers/get-plural-word';
import { getYearFromDate } from '~/shared/helpers/get-year-from-date';
import type { api } from '~/shared/services/api';
import type { ApiResponse } from '~/shared/types/extract-params';

export const getYearValue = (film: ApiResponse<typeof api.films.getList>['list'][number]) => {
  if (film.releasedYears) {
    return `Anniversary: ${film.releasedYears} years (${getYearFromDate(film.releaseDate)})`;
  }

  if (film.inDays) {
    return `In ${film.inDays} ${getPluralWord('day', film.inDays)}`;
  }

  return getYearFromDate(film.releaseDate);
};

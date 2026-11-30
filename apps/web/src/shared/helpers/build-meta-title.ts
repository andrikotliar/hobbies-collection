import { APP_TITLE } from '~/shared/constants/app';

export const buildMetaTitle = (pageTitle: string) => {
  return `${pageTitle} - ${APP_TITLE}`;
};

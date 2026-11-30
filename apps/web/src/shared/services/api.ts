import { redirect } from '@tanstack/react-router';
import { createApiClient, HttpError } from '@hobbies-collection/contracts';
import type { ErrorCode } from '@hobbies-collection/shared';
import { queryClient } from '~/shared/services/query-client';
import { EXPIRATION_TIME_KEY, LOGIN_BLOCK_KEY } from '~/shared/constants/app';
import type { ApiResponse } from '~/shared/types/extract-params';
import { calculateTokenLifeTime } from '~/shared/helpers/calculate-token-life-time';

const TOKEN_ERRORS: Extract<ErrorCode, 'TOKEN_EXPIRED' | 'TOKEN_MISSED'>[] = [
  'TOKEN_EXPIRED',
  'TOKEN_MISSED',
];

const baseUrl = import.meta.env.VITE_SERVER_API_URL;

let refreshPromise: Promise<void> | null = null;

const refreshToken = async () => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) {
          localStorage.removeItem(EXPIRATION_TIME_KEY);
          throw new HttpError(401, 'Unauthorized', res);
        }

        const data = (await res.json()) as ApiResponse<typeof api.auth.refresh>;

        if (data.expiresAt) {
          localStorage.setItem(EXPIRATION_TIME_KEY, data.expiresAt.toString());
        } else {
          localStorage.removeItem(EXPIRATION_TIME_KEY);
        }
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

export const api = createApiClient({
  baseUrl,
  onBefore: async () => {
    const tokenExpiresAt = localStorage.getItem(EXPIRATION_TIME_KEY);

    if (!tokenExpiresAt) {
      return;
    }

    const minutesLeft = calculateTokenLifeTime(tokenExpiresAt);

    if (minutesLeft > 5) {
      return;
    }

    await refreshToken();
  },
  onError: async (error, originalRequest) => {
    if (error.response?.statusCode === 401 && !window.location.pathname.includes('login')) {
      try {
        if (!TOKEN_ERRORS.includes(error.response?.code)) {
          throw new HttpError(error.response.status, error.response.statusText, error.response);
        }

        await refreshToken();

        return originalRequest();
      } catch (_error) {
        localStorage.removeItem(LOGIN_BLOCK_KEY);
        queryClient.removeQueries({ queryKey: queryKey('auth.getState') });
        throw redirect({ to: '/login' });
      }
    }

    throw new HttpError(
      error.response?.statusCode,
      error.response?.message ?? 'Unknown error',
      error.response,
    );
  },
});

type Paths<T> = T extends object
  ? {
      [K in keyof T & string]: K | `${K}.${Paths<T[K]>}`;
    }[keyof T & string]
  : never;

export const queryKey = <TKey extends Paths<typeof api>>(
  key: TKey,
  ...args: any
): [TKey, ...any[]] => [key, ...args];

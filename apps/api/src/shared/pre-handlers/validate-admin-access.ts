import type { FastifyRequest } from 'fastify';
import type { VerifiedTokenData } from '~/modules/auth/types.js';

export const validateAdminAccess = async (request: FastifyRequest) => {
  const cookiesService = request.server.resolve('cookiesService');

  const token = cookiesService.getCookieFromRequest(request, 'ACCESS_TOKEN');

  if (!token) {
    request.isAdminAccessPermitted = false;
    return;
  }

  try {
    request.server.jwt.verify<VerifiedTokenData>(token);
    request.isAdminAccessPermitted = true;
  } catch {
    request.isAdminAccessPermitted = false;
  }
};

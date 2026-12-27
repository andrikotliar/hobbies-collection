import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { DrizzleQueryError } from 'drizzle-orm';
import { ResponseCode } from '~/shared/enums/response-code.js';

export const errorHandler = (error: FastifyError, _: FastifyRequest, reply: FastifyReply) => {
  // eslint-disable-next-line
  console.error(error);

  if (error instanceof DrizzleQueryError) {
    const cause = error.cause as { code: string; detail: string } | undefined;

    if (cause?.code === '23505' && cause.detail) {
      return reply.code(ResponseCode.BAD_REQUEST).send({
        statusCode: ResponseCode.BAD_REQUEST,
        message: cause.detail,
      });
    }

    return reply.code(ResponseCode.SERVER_ERROR).send({
      statusCode: ResponseCode.SERVER_ERROR,
      message: 'Internal Server Error',
    });
  }

  if (!error.statusCode || error.statusCode === ResponseCode.SERVER_ERROR) {
    return reply.code(ResponseCode.SERVER_ERROR).send({
      statusCode: ResponseCode.SERVER_ERROR,
      message: 'Internal Server Error',
    });
  }

  return reply.code(error.statusCode).send({
    code: error.code,
    statusCode: error.statusCode,
    message: error.message,
  });
};

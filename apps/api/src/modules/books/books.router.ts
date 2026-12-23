import { contracts } from '@hobbies-collection/contracts';
import { NotFoundException } from '~/shared/exceptions/not-found.js';
import { createRouter } from '~/shared/helpers/create-router.js';
import { validateAdminAccess } from '~/shared/pre-handlers/validate-admin-access.js';
import { validateAuth } from '~/shared/pre-handlers/validate-auth.js';

export const booksRouter = createRouter(contracts.books, {
  getBook: {
    preHandler: [validateAdminAccess],
    handler: async ({ app, request }) => {
      const data = await app
        .resolve('booksService')
        .getBook(request.params.id, request.isAdminAccessPermitted ? 'admin' : 'public');

      return { data };
    },
  },
  getList: {
    preHandler: [validateAdminAccess],
    handler: async ({ app, request }) => {
      const data = await app
        .resolve('booksService')
        .getList(request.query, request.isAdminAccessPermitted ? 'admin' : 'public');

      return { data };
    },
  },
  createBook: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').createBook(request.body);

      return { data };
    },
  },
  updateBook: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').updateBook(request.params.id, request.body);

      return { data };
    },
  },
  deleteBook: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      await app.resolve('booksService').deleteBook(request.params.id);

      return { data: { id: request.params.id } };
    },
  },
  getAdminList: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').getAdminList(request.query);

      return { data };
    },
  },

  getEditableBook: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').getEditableBook(request.params.id);

      return { data };
    },
  },

  getReadingOrder: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').getNextBookOrderNumber(request.query.q);

      return { data };
    },
  },

  search: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app
        .resolve('booksService')
        .search(request.query.q, request.query.selected);

      return { data };
    },
  },

  getSeries: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').getSeries(request.params.id);

      return { data };
    },
  },

  markCompleted: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').markCompleted(request.params.id);

      if (data.status === 'not-found') {
        throw new NotFoundException({ message: `Book ${request.params.id} not found` });
      }

      return { data: { id: request.params.id } };
    },
  },

  getReadingOrders: {
    preHandler: [validateAuth],
    handler: async ({ app, request }) => {
      const data = await app.resolve('booksService').getReadingOrder(request.query.search);

      return { data };
    },
  },

  getStats: {
    preHandler: [validateAuth],
    handler: async ({ app }) => {
      const data = await app.resolve('booksService').getBookStats();

      return { data };
    },
  },
});

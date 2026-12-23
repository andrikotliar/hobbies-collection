import {
  BookInputSchema,
  BooksSearchQueryParamsSchema,
  BooksSearchResponseSchema,
  BookResponseSchema,
  BooksAdminListResponseSchema,
  BookSchema,
  BooksListQueryParamsSchema,
  BooksListResponseSchema,
  BookUpdateSchema,
  IdParamSchema,
  BooksSeriesResponseSchema,
  BookReadingOrdersRequestSchema,
  BookReadingOrdersResponseSchema,
  BookStatsResponseSchema,
} from '@hobbies-collection/shared';
import { createContract } from '../helpers/define-contracts.js';

export const booksContract = {
  getList: createContract({
    url: '/books',
    method: 'GET',
    schema: {
      querystring: BooksListQueryParamsSchema,
      response: BooksListResponseSchema,
    },
  }),
  getAdminList: createContract({
    url: '/books/admin',
    method: 'GET',
    schema: {
      querystring: BooksListQueryParamsSchema,
      response: BooksAdminListResponseSchema,
    },
  }),
  getBook: createContract({
    url: '/books/:id',
    method: 'GET',
    schema: {
      params: IdParamSchema,
      response: BookResponseSchema,
    },
  }),
  getEditableBook: createContract({
    url: '/books/admin/:id',
    method: 'GET',
    schema: {
      params: IdParamSchema,
      response: BookInputSchema,
    },
  }),
  createBook: createContract({
    url: '/books',
    method: 'POST',
    schema: {
      body: BookInputSchema,
      response: BookSchema,
    },
  }),
  updateBook: createContract({
    url: '/books/:id',
    method: 'PATCH',
    schema: {
      body: BookUpdateSchema,
      params: IdParamSchema,
      response: BookSchema,
    },
  }),
  deleteBook: createContract({
    url: '/books/:id',
    method: 'DELETE',
    schema: {
      params: IdParamSchema,
      response: IdParamSchema,
    },
  }),
  getReadingOrder: createContract({
    url: '/books/order',
    method: 'GET',
    schema: {
      querystring: BooksSearchQueryParamsSchema,
      response: BooksSearchResponseSchema,
    },
  }),
  search: createContract({
    url: '/books/search',
    method: 'GET',
    schema: {
      querystring: BooksSearchQueryParamsSchema,
      response: BooksSearchResponseSchema,
    },
  }),
  getSeries: createContract({
    url: '/books/series/:id',
    method: 'GET',
    schema: {
      params: IdParamSchema,
      response: BooksSeriesResponseSchema,
    },
  }),
  markCompleted: createContract({
    url: '/books/:id/completed',
    method: 'PATCH',
    schema: {
      params: IdParamSchema,
      response: IdParamSchema,
    },
  }),
  getReadingOrders: createContract({
    url: '/books/admin/orders',
    method: 'GET',
    schema: {
      querystring: BookReadingOrdersRequestSchema,
      response: BookReadingOrdersResponseSchema,
    },
  }),
  getStats: createContract({
    url: '/books/stats',
    method: 'GET',
    schema: {
      response: BookStatsResponseSchema,
    },
  }),
};

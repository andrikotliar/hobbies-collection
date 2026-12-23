import {
  BookReadStatus,
  PAGE_LIMITS,
  type BookAdminListResponse,
  type BookInput,
  type BookListResponse,
  type BooksSearchResponse,
  type BookResponse,
  type BooksListQueryParams,
  type BookUpdateInput,
  type TBookReadStatus,
} from '@hobbies-collection/shared';
import type { Book } from '~/database/schema.js';
import { buildListOptions } from '~/shared/helpers/build-list-options.js';
import { throwIfNotFound } from '~/shared/helpers/throw-if-not-found.js';
import type { AccessLevel } from '~/shared/types/access-level.js';
import type { Deps } from '~/shared/types/deps.js';

export class BooksService {
  constructor(private readonly deps: Deps<'booksRepository' | 'storageService'>) {}

  private getStatusesFilter(accessLevel: AccessLevel, status?: TBookReadStatus) {
    if (accessLevel === 'admin') {
      if (status) {
        return [status];
      }

      return [BookReadStatus.PLANNED, BookReadStatus.READ];
    }
    return [BookReadStatus.READ];
  }

  async getBook(id: number, level: AccessLevel): Promise<BookResponse> {
    const data = await throwIfNotFound(
      this.deps.booksRepository.get(id, this.getStatusesFilter(level)),
    );

    return {
      ...data,
      imagePath: this.deps.storageService.constructFullObjectPath(data.imagePath),
      authors: data.authors.map((item) => item.author),
      genres: data.genres.map((item) => item.genre),
    };
  }

  async getList(queries: BooksListQueryParams, level: AccessLevel): Promise<BookListResponse> {
    const data = await this.deps.booksRepository.list(
      queries,
      this.getStatusesFilter(level, queries.status),
    );

    const list = data.list.map((item) => ({
      ...item,
      imagePath: this.deps.storageService.constructFullObjectPath(item.imagePath),
    }));

    return {
      list,
      pageLimit: PAGE_LIMITS.booksList,
      total: data.total,
    };
  }

  async getAdminList(queries: BooksListQueryParams): Promise<BookAdminListResponse> {
    const { status, orderKey = 'updatedAt', order = 'desc', ...otherQueries } = queries;

    const result = await this.deps.booksRepository.list(
      { ...otherQueries, order, orderKey },
      status ? [status] : [BookReadStatus.PLANNED, BookReadStatus.READ],
    );

    return { list: result.list, pageLimit: PAGE_LIMITS.booksList, total: result.total };
  }

  async deleteBook(id: number): Promise<void> {
    await this.deps.booksRepository.delete(id);
  }

  async createBook(input: BookInput) {
    return this.deps.booksRepository.create(input);
  }

  async updateBook(id: number, input: BookUpdateInput) {
    return this.deps.booksRepository.update(id, input);
  }

  async getEditableBook(id: number): Promise<BookInput> {
    const book = await throwIfNotFound(this.deps.booksRepository.getEditableBook(id));

    return {
      ...book,
      imagePath: this.deps.storageService.constructFullObjectPath(book.imagePath),
      authors: book.authors.map((item) => item.authorId),
      genres: book.genres.map((item) => item.genreId),
    };
  }

  async getNextBookOrderNumber(title?: string): Promise<BooksSearchResponse> {
    if (!title) {
      return [];
    }
    const data = await this.deps.booksRepository.findOrder(title);

    if (!data.targetBook) {
      return [{ value: 1, label: 'Target order not found' }];
    }

    if (!data.nextBook) {
      const nextOrderNumber = data.targetBook.readingOrder + 1;

      return [{ value: nextOrderNumber, label: `After: ${data.targetBook.title}` }];
    }

    const nextOrderNumber = (data.nextBook.readingOrder + data.targetBook.readingOrder) / 2;

    return [{ value: nextOrderNumber, label: `After: ${data.nextBook.title}` }];
  }

  async search(title?: string, selected?: number[]): Promise<BooksSearchResponse> {
    if (!title && !selected) {
      return [];
    }

    const result: Pick<Book, 'id' | 'title'>[] = [];

    if (title) {
      const books = await this.deps.booksRepository.search(title);

      result.push(...books);
    }

    if (selected) {
      const selectedBooks = await this.deps.booksRepository.getByIds(selected);

      result.push(...selectedBooks);
    }

    return buildListOptions(result);
  }

  async getSeries(id: number) {
    const data = await this.deps.booksRepository.getSeries(id);
    return data.map((book) => ({
      ...book,
      imagePath: this.deps.storageService.constructFullObjectPath(book.imagePath),
    }));
  }

  async markCompleted(id: number) {
    const book = await this.deps.booksRepository.getUnreadBook(id);

    if (!book) {
      return { status: 'not-found' };
    }

    await this.deps.booksRepository.markBookCompleted(id);

    return { status: 'updated' };
  }

  async getReadingOrder(search?: string) {
    return this.deps.booksRepository.getReadingOrders(search);
  }

  async getBookStats() {
    return await this.deps.booksRepository.getBookStats();
  }
}

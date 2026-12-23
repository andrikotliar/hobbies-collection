import {
  BookReadStatus,
  getSkipValue,
  PAGE_LIMITS,
  type BookInput,
  type BooksListQueryParams,
  type BookUpdateInput,
  type SortingOrder,
  type TBookReadStatus,
} from '@hobbies-collection/shared';
import { and, asc, eq, gt, ilike, inArray, or, sql, desc, type SQL, count } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { books, booksAuthors, booksGenres, type Book } from '~/database/schema.js';
import { mapBooksListFilters } from '~/modules/books/helpers/map-books-list-filters.js';
import { getDirectionFn } from '~/shared/helpers/get-direction-fn.js';
import { getFirstValue } from '~/shared/helpers/get-first-value.js';
import { sqlSearchQuery } from '~/shared/helpers/sql-search-query.js';
import { updateTableRelations } from '~/shared/helpers/update-table-relations.js';
import type { Deps } from '~/shared/types/deps.js';

export class BooksRepository {
  constructor(private readonly deps: Deps<'db'>) {}

  async list(
    queryParams?: BooksListQueryParams,
    status: TBookReadStatus[] = [BookReadStatus.READ],
  ) {
    const sortingKey = queryParams?.firstBookId ? 'seriesOrder' : queryParams?.orderKey;
    const sortingOrder = queryParams?.firstBookId ? 'asc' : queryParams?.order;

    const sorting = this.mapSorting(sortingKey, sortingOrder);
    const filters = mapBooksListFilters(this.deps.db, queryParams);
    const whereCondition = and(inArray(books.status, status), ...filters);

    const query = this.deps.db
      .select({
        id: books.id,
        title: books.title,
        imagePath: books.imagePath,
        year: books.publicationYear,
        status: books.status,
        ...(queryParams?.firstBookId && { sequenceNumber: books.seriesOrder }),
      })
      .from(books)
      .where(whereCondition)
      .limit(PAGE_LIMITS.booksList)
      .offset(getSkipValue('booksList', queryParams?.pageIndex));

    const total = await this.count(whereCondition);

    const list = await query.orderBy(...sorting);

    return { total, list };
  }

  count(filters: SQL<unknown> | undefined) {
    return this.deps.db.$count(books, filters);
  }

  get(id: number, statuses: TBookReadStatus[] = [BookReadStatus.READ]) {
    return this.deps.db.query.books.findFirst({
      where: and(eq(books.id, id), inArray(books.status, statuses)),
      columns: {
        id: true,
        title: true,
        publicationYear: true,
        pagesNumber: true,
        rating: true,
        imagePath: true,
        status: true,
        firstBookId: true,
        originalLanguage: true,
      },
      extras: (table, { sql }) => {
        const chapter = alias(books, 'chapter');
        const matchingChapters = this.deps.db
          .select({ one: sql`1` })
          .from(chapter)
          .where(eq(chapter.firstBookId, table.id));

        return {
          isSeries: sql<boolean>`
            ${table.firstBookId} IS NOT NULL
            OR EXISTS ${matchingChapters}
          `.as('isSeries'),
        };
      },
      with: {
        authors: {
          with: {
            author: true,
          },
        },
        genres: {
          with: {
            genre: true,
          },
        },
      },
    });
  }

  create(input: BookInput) {
    return this.deps.db.transaction(async (tr) => {
      const { authors, genres, ...bookInput } = input;
      const [newBook] = await tr.insert(books).values(bookInput).returning();

      const bookId = newBook.id;

      if (authors.length) {
        await tr.insert(booksAuthors).values(authors.map((authorId) => ({ authorId, bookId })));
      }

      if (genres.length) {
        await tr.insert(booksGenres).values(genres.map((genreId) => ({ genreId, bookId })));
      }

      return newBook;
    });
  }

  update(bookId: number, input: BookUpdateInput) {
    return this.deps.db.transaction(async (transaction) => {
      const { authors, genres, ...bookParams } = input;

      const now = new Date();

      const [updatedBook] = await transaction
        .update(books)
        .set({ ...bookParams, updatedAt: now.toISOString() })
        .where(eq(books.id, bookId))
        .returning();

      if (authors) {
        await updateTableRelations({
          transaction,
          where: { bookId },
          table: booksAuthors,
          values: authors.map((authorId) => ({
            authorId,
            bookId,
          })),
        });
      }

      if (genres) {
        await updateTableRelations({
          transaction,
          where: { bookId },
          table: booksGenres,
          values: genres.map((genreId) => ({
            genreId,
            bookId,
          })),
        });
      }

      return updatedBook;
    });
  }

  delete(id: number) {
    return this.deps.db.delete(books).where(eq(books.id, id));
  }

  getEditableBook(id: number) {
    return this.deps.db.query.books.findFirst({
      where: eq(books.id, id),
      with: {
        authors: true,
        genres: true,
      },
    });
  }

  async findOrder(title: string) {
    const targetBook = await this.deps.db.query.books.findFirst({
      where: ilike(books.title, sqlSearchQuery(title)),
      columns: {
        readingOrder: true,
        title: true,
      },
    });

    if (!targetBook) {
      return { targetBook: null, nextBook: null };
    }

    const nextBook = await this.deps.db.query.books.findFirst({
      columns: {
        readingOrder: true,
        title: true,
      },
      where: gt(books.readingOrder, targetBook.readingOrder),
      orderBy: asc(books.readingOrder),
    });

    return {
      targetBook,
      nextBook,
    };
  }

  search(title: string) {
    return this.deps.db
      .select({ title: books.title, id: books.id })
      .from(books)
      .where(ilike(books.title, sqlSearchQuery(title)));
  }

  getByIds(ids: number[]) {
    return this.deps.db
      .select({ title: books.title, id: books.id })
      .from(books)
      .where(inArray(books.id, ids));
  }

  getSeries(id: number) {
    return this.deps.db
      .select({
        id: books.id,
        title: books.title,
        imagePath: books.imagePath,
        order: books.seriesOrder,
      })
      .from(books)
      .where(or(eq(books.id, id), eq(books.firstBookId, id)))
      .orderBy(sql`${books.seriesOrder} ASC NULLS FIRST`);
  }

  private mapSorting(key: string | undefined, direction: SortingOrder = 'desc') {
    if (!key) {
      return [desc(books.publicationYear), desc(books.id)];
    }

    return [getDirectionFn(direction)(books[key as keyof Book]), desc(books.id)];
  }

  async markBookCompleted(id: number) {
    await this.deps.db.update(books).set({ status: 'READ' }).where(eq(books.id, id));
  }

  async getUnreadBook(id: number) {
    return getFirstValue(
      this.deps.db
        .select({ id: books.id })
        .from(books)
        .where(and(eq(books.id, id), eq(books.status, BookReadStatus.PLANNED))),
    );
  }

  async getReadingOrders(search?: string) {
    if (!search) {
      const defaultResult = await this.deps.db
        .select({ id: books.id, title: books.title, readingOrder: books.readingOrder })
        .from(books)
        .orderBy(desc(books.readingOrder))
        .limit(5);

      return defaultResult.map((book, index) => ({
        ...book,
        nextBookReadingOrder: index === 0 ? null : (defaultResult[index - 1]?.readingOrder ?? null),
      }));
    }

    const searchedBooks = await this.deps.db
      .select({ id: books.id, title: books.title, readingOrder: books.readingOrder })
      .from(books)
      .where(ilike(books.title, sqlSearchQuery(search)))
      .orderBy(asc(books.readingOrder));

    if (!searchedBooks.length) {
      return [];
    }

    const promises = searchedBooks.map(async (book) => {
      const [nextBook] = await this.deps.db
        .select({ readingOrder: books.readingOrder })
        .from(books)
        .where(gt(books.readingOrder, book.readingOrder))
        .orderBy(asc(books.readingOrder))
        .limit(1);

      return {
        ...book,
        nextBookReadingOrder: nextBook ? nextBook.readingOrder : null,
      };
    });

    return await Promise.all(promises);
  }

  getBookStats() {
    return this.deps.db
      .select({ status: books.status, count: count() })
      .from(books)
      .groupBy(books.status);
  }
}

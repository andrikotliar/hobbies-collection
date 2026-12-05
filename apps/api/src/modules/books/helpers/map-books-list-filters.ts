import type { BooksListQueryParams } from '@hobbies-collection/shared';
import { and, eq, exists, ilike, inArray, or, type SQL } from 'drizzle-orm';
import { books, booksAuthors, booksGenres } from '~/database/schema.js';
import type { Database } from '~/plugins/index.js';
import { sqlSearchQuery } from '~/shared/helpers/sql-search-query.js';

export const mapBooksListFilters = (
  db: Database,
  queryParams: BooksListQueryParams | undefined,
): SQL[] => {
  if (!queryParams) {
    return [];
  }

  const {
    rating,
    authorIds,
    genreIds,
    q,
    firstBookId,
    publicationYear,
    pagesNumber,
    originalLanguage,
  } = queryParams;

  const filters: SQL[] = [];

  if (q) {
    filters.push(ilike(books.title, sqlSearchQuery(q)));
  }

  if (rating) {
    filters.push(eq(books.rating, rating));
  }

  if (authorIds?.length) {
    filters.push(
      exists(
        db
          .select()
          .from(booksAuthors)
          .where(and(eq(books.id, booksAuthors.bookId), inArray(booksAuthors.authorId, authorIds))),
      ),
    );
  }

  if (genreIds?.length) {
    filters.push(
      exists(
        db
          .select()
          .from(booksGenres)
          .where(and(eq(books.id, booksGenres.bookId), inArray(booksGenres.genreId, genreIds))),
      ),
    );
  }

  if (firstBookId) {
    const filter = or(eq(books.firstBookId, firstBookId), eq(books.id, firstBookId));

    if (filter) {
      filters.push(filter);
    }
  }

  if (publicationYear) {
    filters.push(eq(books.publicationYear, publicationYear));
  }

  if (pagesNumber) {
    filters.push(eq(books.pagesNumber, pagesNumber));
  }

  if (originalLanguage) {
    filters.push(eq(books.originalLanguage, originalLanguage));
  }

  return filters;
};

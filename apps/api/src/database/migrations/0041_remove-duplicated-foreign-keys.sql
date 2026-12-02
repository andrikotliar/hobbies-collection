ALTER TABLE "books_authors" DROP CONSTRAINT "books_authors_book_id_books_id_fk";
--> statement-breakpoint
ALTER TABLE "books_authors" DROP CONSTRAINT "books_authors_author_id_people_id_fk";
--> statement-breakpoint
ALTER TABLE "books_genres" DROP CONSTRAINT "books_genres_book_id_books_id_fk";
--> statement-breakpoint
ALTER TABLE "books_genres" DROP CONSTRAINT "books_genres_genre_id_genres_id_fk";

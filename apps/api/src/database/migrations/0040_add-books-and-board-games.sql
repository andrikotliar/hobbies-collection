CREATE TYPE "public"."book_read_status" AS ENUM('READ', 'PLANNED');--> statement-breakpoint
CREATE TABLE "board_games" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"main_game_id" integer,
	"games_played" integer DEFAULT 0,
	"released_year" integer NOT NULL,
	"rating" integer DEFAULT 1 NOT NULL,
	"image_path" text,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "board_games_creators" (
	"id" serial PRIMARY KEY NOT NULL,
	"board_game_id" integer NOT NULL,
	"creator_id" integer NOT NULL,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "books" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"publication_year" integer,
	"pages_number" integer,
	"rating" integer DEFAULT 1,
	"image_path" text,
	"status" "book_read_status" DEFAULT 'PLANNED' NOT NULL,
	"reading_order" numeric NOT NULL,
	"first_book_id" integer,
	"series_order" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "books_authors" (
	"id" serial PRIMARY KEY NOT NULL,
	"book_id" integer NOT NULL,
	"author_id" integer NOT NULL,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL,
	CONSTRAINT "book_author_unique" UNIQUE("book_id","author_id")
);
--> statement-breakpoint
CREATE TABLE "books_genres" (
	"id" serial PRIMARY KEY NOT NULL,
	"book_id" integer NOT NULL,
	"genre_id" integer NOT NULL,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL,
	CONSTRAINT "book_genres_unique" UNIQUE("book_id","genre_id")
);
--> statement-breakpoint
DROP TABLE "hobbies" CASCADE;--> statement-breakpoint
DROP TABLE "hobby_items" CASCADE;--> statement-breakpoint
DROP TABLE "hobby_items_collections" CASCADE;--> statement-breakpoint
DROP TABLE "hobby_items_people" CASCADE;--> statement-breakpoint
ALTER TABLE "board_games_creators" ADD CONSTRAINT "board_games_creators_board_game_id_board_games_id_fk" FOREIGN KEY ("board_game_id") REFERENCES "public"."board_games"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "board_games_creators" ADD CONSTRAINT "board_games_creators_creator_id_people_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "board_games_creators" ADD CONSTRAINT "board_games_creators_board_game_id_fkey" FOREIGN KEY ("board_game_id") REFERENCES "public"."board_games"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "board_games_creators" ADD CONSTRAINT "board_games_creators_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_authors" ADD CONSTRAINT "books_authors_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_authors" ADD CONSTRAINT "books_authors_author_id_people_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_authors" ADD CONSTRAINT "book_authors_book_id_fkey" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_authors" ADD CONSTRAINT "book_authors_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "public"."people"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_genres" ADD CONSTRAINT "books_genres_book_id_books_id_fk" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_genres" ADD CONSTRAINT "books_genres_genre_id_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_genres" ADD CONSTRAINT "book_genres_book_id_fkey" FOREIGN KEY ("book_id") REFERENCES "public"."books"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "books_genres" ADD CONSTRAINT "book_genres_genre_id_fkey" FOREIGN KEY ("genre_id") REFERENCES "public"."genres"("id") ON DELETE cascade ON UPDATE no action;
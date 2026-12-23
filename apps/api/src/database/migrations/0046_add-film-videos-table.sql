CREATE TABLE "film_videos" (
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar,
	"film_id" integer NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "film_videos" ADD CONSTRAINT "film_videos_film_id_films_id_fk" FOREIGN KEY ("film_id") REFERENCES "public"."films"("id") ON DELETE cascade ON UPDATE cascade;
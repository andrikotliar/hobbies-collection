ALTER TABLE "board_games" RENAME COLUMN "released_year" TO "release_year";--> statement-breakpoint
ALTER TABLE "board_games" DROP COLUMN "description";--> statement-breakpoint
ALTER TABLE "board_games" DROP COLUMN "games_played";
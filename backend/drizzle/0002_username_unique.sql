ALTER TABLE "bookmarks" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
UPDATE "bookmarks" SET "status" = 'IN_PROGRESS' WHERE "status" = 'WATCHING';--> statement-breakpoint
DROP TYPE "public"."bookmark_status";--> statement-breakpoint
CREATE TYPE "public"."bookmark_status" AS ENUM('IN_PROGRESS', 'COMPLETED', 'PLANNED', 'PAUSED', 'DROPPED');--> statement-breakpoint
ALTER TABLE "bookmarks" ALTER COLUMN "status" SET DATA TYPE "public"."bookmark_status" USING "status"::"public"."bookmark_status";--> statement-breakpoint
ALTER TABLE "bookmarks" ALTER COLUMN "external_id" SET DATA TYPE integer USING "external_id"::integer;--> statement-breakpoint
UPDATE "users" SET "email" = lower(trim("email")) WHERE "email" <> lower(trim("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_unique" ON "users" USING btree (lower("username"));
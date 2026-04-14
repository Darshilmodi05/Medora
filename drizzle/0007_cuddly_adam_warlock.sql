ALTER TABLE "doctors" RENAME COLUMN "available_slots" TO "email";--> statement-breakpoint
ALTER TABLE "sessions" DROP CONSTRAINT "sessions_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "appointments" ALTER COLUMN "slot_time" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ALTER COLUMN "specialization" SET DATA TYPE varchar(255);--> statement-breakpoint
ALTER TABLE "doctors" ALTER COLUMN "profile_image" SET DATA TYPE varchar(500);--> statement-breakpoint
ALTER TABLE "doctors" ALTER COLUMN "profile_image" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "doctors" ALTER COLUMN "bio" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "id" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1);--> statement-breakpoint
ALTER TABLE "doctors" ADD COLUMN "weekly_availability" json DEFAULT '[]'::json;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "clerk_id" varchar(255);--> statement-breakpoint
ALTER TABLE "appointments" DROP COLUMN "patient_id";--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_email_unique" UNIQUE("email");--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_clerk_id_unique" UNIQUE("clerk_id");
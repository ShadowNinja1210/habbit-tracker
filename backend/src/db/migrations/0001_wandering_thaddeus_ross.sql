CREATE TABLE "habit_schedule" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"habit_id" uuid NOT NULL,
	"frequency_type" text NOT NULL,
	"times_required" integer NOT NULL,
	"week_days" integer[]
);

CREATE TABLE "habit_units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"habit_id" uuid NOT NULL,
	"unit_name" text NOT NULL,
	"conversion_to_base" integer NOT NULL
);

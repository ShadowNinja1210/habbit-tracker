import { pgTable, uuid, text, integer } from "drizzle-orm/pg-core";

export const habitSchedule = pgTable("habit_schedule", {
  id: uuid("id").primaryKey().defaultRandom(),
  habitId: uuid("habit_id").notNull(),
  frequencyType: text("frequency_type").notNull(),
  timesRequired: integer("times_required").notNull(),
  weekDays: integer("week_days").array(),
});

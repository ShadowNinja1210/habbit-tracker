import { pgTable, uuid, integer, date, timestamp } from "drizzle-orm/pg-core";

export const dailyHabitLogs = pgTable("daily_habit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  habitId: uuid("habit_id").notNull(),
  logDate: date("log_date").notNull(), // user-local date
  loggedValue: integer("logged_value").notNull(), // base unit
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

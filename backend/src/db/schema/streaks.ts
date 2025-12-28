import { pgTable, uuid, integer, date, timestamp } from "drizzle-orm/pg-core";

export const streaks = pgTable("streaks", {
  userId: uuid("user_id").primaryKey(),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPassedDate: date("last_passed_date"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

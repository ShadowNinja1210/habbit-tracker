import {
  pgTable,
  uuid,
  integer,
  boolean,
  date,
  timestamp,
} from "drizzle-orm/pg-core";

export const dailyEvaluations = pgTable("daily_evaluations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  evaluationDate: date("evaluation_date").notNull(),
  totalHabits: integer("total_habits").notNull(),
  passedHabits: integer("passed_habits").notNull(),
  dayPassed: boolean("day_passed").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

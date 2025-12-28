import { pgTable, uuid, time, boolean } from "drizzle-orm/pg-core";

export const habitReminders = pgTable("habit_reminders", {
  id: uuid("id").primaryKey().defaultRandom(),
  habitId: uuid("habit_id").notNull(),
  reminderTime: time("reminder_time").notNull(), // HH:MM
  isActive: boolean("is_active").default(true).notNull(),
});

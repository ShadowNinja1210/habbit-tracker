import { pgTable, uuid, text, integer } from "drizzle-orm/pg-core";

export const habitUnits = pgTable("habit_units", {
  id: uuid("id").primaryKey().defaultRandom(),
  habitId: uuid("habit_id").notNull(),
  unitName: text("unit_name").notNull(),
  conversionToBase: integer("conversion_to_base").notNull(),
});

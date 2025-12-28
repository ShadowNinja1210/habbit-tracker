import { pgTable, uuid, integer, text } from "drizzle-orm/pg-core";

export const rewards = pgTable("rewards", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  streakDay: integer("streak_day").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
});

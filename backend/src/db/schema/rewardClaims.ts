import { pgTable, uuid, timestamp } from "drizzle-orm/pg-core";

export const rewardClaims = pgTable("reward_claims", {
  id: uuid("id").primaryKey().defaultRandom(),
  rewardId: uuid("reward_id").notNull(),
  claimedAt: timestamp("claimed_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

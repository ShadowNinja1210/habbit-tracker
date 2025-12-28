import { db } from "../db/index.js";
import { streaks } from "../db/schema/streaks.js";
import { eq } from "drizzle-orm";

export async function updateStreak(
  userId: string,
  date: string,
  dayPassed: boolean
) {
  const existing = await db
    .select()
    .from(streaks)
    .where(eq(streaks.userId, userId))
    .limit(1);

  if (!existing.length) {
    await db.insert(streaks).values({
      userId,
      currentStreak: dayPassed ? 1 : 0,
      longestStreak: dayPassed ? 1 : 0,
      lastPassedDate: dayPassed ? date : null,
    });
    return;
  }

  const streak = existing[0];

  if (!dayPassed) {
    await db
      .update(streaks)
      .set({
        currentStreak: 0,
        updatedAt: new Date(),
      })
      .where(eq(streaks.userId, userId));
    return;
  }

  const newCurrent = streak.currentStreak + 1;
  const newLongest = Math.max(newCurrent, streak.longestStreak);

  await db
    .update(streaks)
    .set({
      currentStreak: newCurrent,
      longestStreak: newLongest,
      lastPassedDate: date,
      updatedAt: new Date(),
    })
    .where(eq(streaks.userId, userId));
}

import { db } from "../db/index.js";
import { habits } from "../db/schema/habits.js";
import { habitSchedule } from "../db/schema/habitSchedule.js";
import { dailyHabitLogs } from "../db/schema/dailyHabitLogs.js";
import { dailyEvaluations } from "../db/schema/dailyEvaluations.js";
import { streaks } from "../db/schema/streaks.js";
import { eq, and, sql } from "drizzle-orm";
import { updateStreak } from "../services/streak.service.js";

const HABIT_PASS_PERCENT = 85;

export async function runDailyEvaluation(
  userId: string,
  date: string // YYYY-MM-DD (user-local)
) {
  /** 1. Prevent duplicate evaluation */
  const existing = await db
    .select()
    .from(dailyEvaluations)
    .where(
      and(
        eq(dailyEvaluations.userId, userId),
        eq(dailyEvaluations.evaluationDate, date)
      )
    )
    .limit(1);

  if (existing.length) {
    return existing[0];
  }

  /** 2. Fetch active habits */
  const activeHabits = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.isActive, true)));

  if (activeHabits.length === 0) {
    return null;
  }

  /** 3. Aggregate logs per habit */
  const habitProgress = await db.execute(sql`
    SELECT
      habit_id,
      SUM(logged_value) AS total_logged
    FROM daily_habit_logs
    WHERE log_date = ${date}
    GROUP BY habit_id
  `);

  const progressMap = new Map<string, number>();
  habitProgress.rows.forEach((row: any) => {
    progressMap.set(row.habit_id, Number(row.total_logged));
  });

  /** 4. Habit-level evaluation */
  let passedHabits = 0;

  for (const habit of activeHabits) {
    const logged = progressMap.get(habit.id) ?? 0;
    const completionPercent = (logged / habit.targetValue) * 100;

    if (completionPercent >= HABIT_PASS_PERCENT) {
      passedHabits++;
    }
  }

  /** 5. Day-level evaluation */
  const totalHabits = activeHabits.length;
  const passPercent = (passedHabits / totalHabits) * 100;

  const dayPassed = totalHabits >= 10 ? passPercent >= 90 : passPercent >= 80;

  /** 6. Persist daily evaluation */
  const [evaluation] = await db
    .insert(dailyEvaluations)
    .values({
      userId,
      evaluationDate: date,
      totalHabits,
      passedHabits,
      dayPassed,
    })
    .returning();

  /** 7. Update streak */
  await updateStreak(userId, date, dayPassed);

  return evaluation;
}

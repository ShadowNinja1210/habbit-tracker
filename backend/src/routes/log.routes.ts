import { Router } from "express";
import { db } from "../db/index.js";
import { dailyHabitLogs } from "../db/schema/dailyHabitLogs.js";
import { habits } from "../db/schema/habits.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /habits/:habitId/logs
router.post("/habits/:habitId/logs", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { habitId } = req.params;
  const { logDate, loggedValue } = req.body;

  if (!logDate || loggedValue <= 0) {
    return res.status(400).json({ message: "Invalid log data" });
  }

  const habit = await db
    .select()
    .from(habits)
    .where(
      and(
        eq(habits.id, habitId),
        eq(habits.userId, userId),
        eq(habits.isActive, true)
      )
    )
    .limit(1);

  if (!habit.length) {
    return res.status(404).json({ message: "Habit not found or inactive" });
  }

  const [log] = await db
    .insert(dailyHabitLogs)
    .values({
      habitId,
      logDate,
      loggedValue,
    })
    .returning();

  return res.status(201).json(log);
});

// GET /logs?date=YYYY-MM-DD
router.get("/logs", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { date } = req.query;

  if (!date || typeof date !== "string") {
    return res.status(400).json({ message: "Date query is required" });
  }

  const result = await db
    .select({
      habitId: dailyHabitLogs.habitId,
      loggedValue: dailyHabitLogs.loggedValue,
      logDate: dailyHabitLogs.logDate,
    })
    .from(dailyHabitLogs)
    .innerJoin(
      habits,
      and(eq(habits.id, dailyHabitLogs.habitId), eq(habits.userId, userId))
    )
    .where(eq(dailyHabitLogs.logDate, date));

  return res.json(result);
});

export default router;

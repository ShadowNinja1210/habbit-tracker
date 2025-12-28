import { Router } from "express";
import { db } from "../db/index.js";
import { habitSchedule } from "../db/schema/habitSchedule.js";
import { habits } from "../db/schema/habits.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /habits/:habitId/schedule
router.post(
  "/habits/:habitId/schedule",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { habitId } = req.params;
    const { frequencyType, timesRequired, weekDays } = req.body;

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(404).json({ message: "Habit not found" });
    }

    if (
      frequencyType === "custom_week_days" &&
      (!Array.isArray(weekDays) || weekDays.length === 0)
    ) {
      return res.status(400).json({ message: "Week days required" });
    }

    const existing = await db
      .select()
      .from(habitSchedule)
      .where(eq(habitSchedule.habitId, habitId))
      .limit(1);

    if (existing.length) {
      return res.status(409).json({ message: "Schedule already exists" });
    }

    const [schedule] = await db
      .insert(habitSchedule)
      .values({
        habitId,
        frequencyType,
        timesRequired,
        weekDays,
      })
      .returning();

    return res.status(201).json(schedule);
  }
);

// PATCH /habits/:habitId/schedule
router.patch(
  "/habits/:habitId/schedule",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { habitId } = req.params;

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const updates = req.body;

    const result = await db
      .update(habitSchedule)
      .set(updates)
      .where(eq(habitSchedule.habitId, habitId))
      .returning();

    if (!result.length) {
      return res.status(404).json({ message: "Schedule not found" });
    }

    return res.json(result[0]);
  }
);

// GET /habits/:habitId/schedule
router.get(
  "/habits/:habitId/schedule",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { habitId } = req.params;

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const schedule = await db
      .select()
      .from(habitSchedule)
      .where(eq(habitSchedule.habitId, habitId))
      .limit(1);

    return res.json(schedule[0] ?? null);
  }
);

export default router;

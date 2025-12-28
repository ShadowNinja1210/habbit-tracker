import { Router } from "express";
import { db } from "../db/index.js";
import { habitReminders } from "../db/schema/habitReminders.js";
import { habits } from "../db/schema/habits.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /habits/:habitId/reminders
router.post(
  "/habits/:habitId/reminders",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { habitId } = req.params;
    const { reminderTime } = req.body;

    if (!reminderTime) {
      return res.status(400).json({ message: "Reminder time is required" });
    }

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const [reminder] = await db
      .insert(habitReminders)
      .values({
        habitId,
        reminderTime,
      })
      .returning();

    return res.status(201).json(reminder);
  }
);
// GET /habits/:habitId/reminders
router.get(
  "/habits/:habitId/reminders",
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

    const reminders = await db
      .select()
      .from(habitReminders)
      .where(eq(habitReminders.habitId, habitId));

    return res.json(reminders);
  }
);

// PATCH /habits/:reminderId/reminders
router.patch(
  "/habits/:reminderId/reminders",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { reminderId } = req.params;

    const reminder = await db
      .select({
        habitId: habitReminders.habitId,
      })
      .from(habitReminders)
      .where(eq(habitReminders.id, reminderId))
      .limit(1);

    if (!reminder.length) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, reminder[0].habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const [updated] = await db
      .update(habitReminders)
      .set(req.body)
      .where(eq(habitReminders.id, reminderId))
      .returning();

    return res.json(updated);
  }
);

// DELETE /habits/:reminderId/reminders
router.delete(
  "/habits/:reminderId/reminders",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { reminderId } = req.params;

    const reminder = await db
      .select({
        habitId: habitReminders.habitId,
      })
      .from(habitReminders)
      .where(eq(habitReminders.id, reminderId))
      .limit(1);

    if (!reminder.length) {
      return res.status(404).json({ message: "Reminder not found" });
    }

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, reminder[0].habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await db.delete(habitReminders).where(eq(habitReminders.id, reminderId));

    return res.status(204).send();
  }
);

export default router;

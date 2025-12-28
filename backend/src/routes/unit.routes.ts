import { Router } from "express";
import { db } from "../db/index.js";
import { habitUnits } from "../db/schema/habitUnits.js";
import { habits } from "../db/schema/habits.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /habits/:habitId/units
router.post(
  "/habits/:habitId/units",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { habitId } = req.params;
    const { unitName, conversionToBase } = req.body;

    if (!unitName || conversionToBase <= 0) {
      return res.status(400).json({ message: "Invalid unit conversion data" });
    }

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const existing = await db
      .select()
      .from(habitUnits)
      .where(
        and(eq(habitUnits.habitId, habitId), eq(habitUnits.unitName, unitName))
      )
      .limit(1);

    if (existing.length) {
      return res.status(409).json({ message: "Unit already exists" });
    }

    const [unit] = await db
      .insert(habitUnits)
      .values({
        habitId,
        unitName,
        conversionToBase,
      })
      .returning();

    return res.status(201).json(unit);
  }
);

// GET /habits/:habitId/units
router.get("/habits/:habitId/units", async (req: AuthenticatedRequest, res) => {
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

  const units = await db
    .select()
    .from(habitUnits)
    .where(eq(habitUnits.habitId, habitId));

  return res.json(units);
});

// DELETE /habits/:unitId/units
router.delete(
  "/habits/:unitId/units",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { unitId } = req.params;

    const unit = await db
      .select({
        habitId: habitUnits.habitId,
      })
      .from(habitUnits)
      .where(eq(habitUnits.id, unitId))
      .limit(1);

    if (!unit.length) {
      return res.status(404).json({ message: "Unit not found" });
    }

    const habit = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, unit[0].habitId), eq(habits.userId, userId)))
      .limit(1);

    if (!habit.length) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await db.delete(habitUnits).where(eq(habitUnits.id, unitId));

    return res.status(204).send();
  }
);

export default router;

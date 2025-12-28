import { Router } from "express";
import { db } from "../db/index.js";
import { habits } from "../db/schema/habits.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";
import { assertUserExists } from "../utils/assertUser.js";

const router = Router();

// POST: /habits
router.post("/habits", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  await assertUserExists(userId);

  const { name, description, baseUnit, targetValue, maxMarks } = req.body;

  if (!name || !baseUnit || !targetValue || !maxMarks) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const [habit] = await db
    .insert(habits)
    .values({
      userId,
      name,
      description,
      baseUnit,
      targetValue,
      maxMarks,
    })
    .returning();

  return res.status(201).json(habit);
});

// GET: /habits
router.get("/habits", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  await assertUserExists(userId);

  const result = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, userId), eq(habits.isActive, true)));

  return res.json(result);
});

// GET /habits/:habitId
router.get("/habits/:habitId", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { habitId } = req.params;

  const result = await db
    .select()
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .limit(1);

  if (result.length === 0) {
    return res.status(404).json({ message: "Habit not found" });
  }

  return res.json(result[0]);
});

// PATCH /habits/:habitId
router.patch("/habits/:habitId", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { habitId } = req.params;

  const updates = req.body;

  const result = await db
    .update(habits)
    .set(updates)
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .returning();

  if (result.length === 0) {
    return res.status(404).json({ message: "Habit not found or not owned" });
  }

  return res.json(result[0]);
});

// DELETE /habits/:habitId
router.delete("/habits/:habitId", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { habitId } = req.params;

  const result = await db
    .update(habits)
    .set({ isActive: false })
    .where(and(eq(habits.id, habitId), eq(habits.userId, userId)))
    .returning();

  if (result.length === 0) {
    return res.status(404).json({ message: "Habit not found" });
  }

  return res.status(204).send();
});

export default router;
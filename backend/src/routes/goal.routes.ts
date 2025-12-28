import { Router } from "express";
import { db } from "../db/index.js";
import { oneTimeGoals } from "../db/schema/goals.js";
import { eq } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /goals

router.post("/goals", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { title, deadlineDate } = req.body;

  if (!title || !deadlineDate) {
    return res.status(400).json({ message: "Invalid goal data" });
  }

  const [goal] = await db
    .insert(oneTimeGoals)
    .values({ userId, ...req.body })
    .returning();

  return res.status(201).json(goal);
});

// GET /goals
router.get("/goals", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;

  const goals = await db
    .select()
    .from(oneTimeGoals)
    .where(eq(oneTimeGoals.userId, userId));

  return res.json(goals);
});

// PATCH /goals/:goalId
router.patch("/goals/:goalId", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { goalId } = req.params;

  const result = await db
    .update(oneTimeGoals)
    .set(req.body)
    .where(eq(oneTimeGoals.id, goalId))
    .returning();

  if (!result.length) {
    return res.status(404).json({ message: "Goal not found" });
  }

  return res.json(result[0]);
});

// DELETE /goals/:goalId
router.delete("/goals/:goalId", async (req: AuthenticatedRequest, res) => {
  const { goalId } = req.params;
  await db.delete(oneTimeGoals).where(eq(oneTimeGoals.id, goalId));
  return res.status(204).send();
});

export default router;

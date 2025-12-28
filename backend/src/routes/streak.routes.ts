import { Router } from "express";
import { db } from "../db/index.js";
import { streaks } from "../db/schema/streaks.js";
import { eq } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

router.get("/streaks", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;

  const result = await db
    .select()
    .from(streaks)
    .where(eq(streaks.userId, userId))
    .limit(1);

  return res.json(
    result[0] ?? {
      currentStreak: 0,
      longestStreak: 0,
    }
  );
});

export default router;

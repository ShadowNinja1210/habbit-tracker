import { Router } from "express";
import { db } from "../db/index.js";
import { rewards } from "../db/schema/rewards.js";
import { rewardClaims } from "../db/schema/rewardClaims.js";
import { streaks } from "../db/schema/streaks.js";
import { eq, and, asc } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

// POST /rewards
router.post("/rewards", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { streakDay, imageUrl, description } = req.body;

  if (!streakDay || !imageUrl) {
    return res.status(400).json({ message: "Invalid reward data" });
  }

  const existing = await db
    .select()
    .from(rewards)
    .where(eq(rewards.userId, userId))
    .orderBy(asc(rewards.streakDay));

  if (existing.length) {
    const minGap = existing[0].streakDay;
    const last = existing[existing.length - 1].streakDay;

    if (streakDay - last < minGap) {
      return res.status(400).json({
        message: `Next reward must be at least ${minGap} days apart`,
      });
    }
  }

  const [reward] = await db
    .insert(rewards)
    .values({
      userId,
      streakDay,
      imageUrl,
      description,
    })
    .returning();

  return res.status(201).json(reward);
});

// GET /rewards
router.get("/rewards", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;

  const result = await db
    .select()
    .from(rewards)
    .where(eq(rewards.userId, userId))
    .orderBy(asc(rewards.streakDay));

  return res.json(result);
});

// POST /rewards/:rewardId/claim
router.post(
  "/rewards/:rewardId/claim",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { rewardId } = req.params;

    const reward = await db
      .select()
      .from(rewards)
      .where(and(eq(rewards.id, rewardId), eq(rewards.userId, userId)))
      .limit(1);

    if (!reward.length) {
      return res.status(404).json({ message: "Reward not found" });
    }

    const streak = await db
      .select()
      .from(streaks)
      .where(eq(streaks.userId, userId))
      .limit(1);

    if (!streak.length || streak[0].currentStreak < reward[0].streakDay) {
      return res.status(400).json({ message: "Streak not sufficient" });
    }

    const claimed = await db
      .select()
      .from(rewardClaims)
      .where(eq(rewardClaims.rewardId, rewardId))
      .limit(1);

    if (claimed.length) {
      return res.status(409).json({ message: "Reward already claimed" });
    }

    await db.insert(rewardClaims).values({ rewardId });

    return res.status(200).json({ success: true });
  }
);

export default router;

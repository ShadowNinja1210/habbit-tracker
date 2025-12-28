import { Router } from "express";
import { db } from "../db/index.js";
import { pushTokens } from "../db/schema/pushTokens.js";
import { eq, and } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

/**
 * Register or update Expo push token
 */
router.post(
  "/notifications/register-token",
  async (req: AuthenticatedRequest, res) => {
    const userId = req.auth!.userId;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const existing = await db
      .select()
      .from(pushTokens)
      .where(and(eq(pushTokens.userId, userId), eq(pushTokens.token, token)))
      .limit(1);

    if (!existing.length) {
      await db.insert(pushTokens).values({
        userId,
        token,
      });
    }

    return res.status(200).json({ success: true });
  }
);

export default router;

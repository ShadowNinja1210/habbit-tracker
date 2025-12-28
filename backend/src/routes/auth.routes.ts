import { Router } from "express";
import { db } from "../db/index.js";
import { users } from "../db/schema/users.js";
import { eq } from "drizzle-orm";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

router.post("/auth/sync-user", async (req: AuthenticatedRequest, res) => {
  const { userId, email } = req.auth!;
  const { timezone } = req.body;

  if (!timezone) {
    return res.status(400).json({ message: "Timezone is required" });
  }

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (existingUser.length === 0) {
    await db.insert(users).values({
      id: userId,
      email: email!,
      timezone,
    });
  } else {
    await db.update(users).set({ timezone }).where(eq(users.id, userId));
  }

  return res.status(200).json({ success: true });
});

export default router;

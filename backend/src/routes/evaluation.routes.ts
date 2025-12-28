import { Router } from "express";
import { runDailyEvaluation } from "../services/evaluation.service.js";
import { AuthenticatedRequest } from "../middleware/clerkAuth.js";

const router = Router();

/**
 * Trigger evaluation manually (cron or testing)
 */
router.post("/evaluations/run", async (req: AuthenticatedRequest, res) => {
  const userId = req.auth!.userId;
  const { date } = req.body;

  if (!date) {
    return res.status(400).json({ message: "Date is required" });
  }

  const result = await runDailyEvaluation(userId, date);
  return res.json(result);
});

export default router;

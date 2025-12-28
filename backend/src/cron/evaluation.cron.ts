import cron from "node-cron";
import { db } from "../db/index.js";
import { users } from "../db/schema/users.js";
import { runDailyEvaluation } from "../services/evaluation.service.js";
import { DateTime } from "luxon";

export function startEvaluationCron() {
  cron.schedule("0 * * * *", async () => {
    const allUsers = await db.select().from(users);

    for (const user of allUsers) {
      const now = DateTime.utc().setZone(user.timezone);

      if (now.hour === 0) {
        const date = now.minus({ days: 1 }).toISODate()!;
        await runDailyEvaluation(user.id, date);
      }
    }
  });
}

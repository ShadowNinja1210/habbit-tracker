import cron from "node-cron";
import { db } from "../db/index.js";
import { habitReminders } from "../db/schema/habitReminders.js";
import { habits } from "../db/schema/habits.js";
import { users } from "../db/schema/users.js";
import { pushTokens } from "../db/schema/pushTokens.js";
import { sendPushNotifications } from "../services/notification.service.js";
import { eq, and } from "drizzle-orm";
import { DateTime } from "luxon";

export function startReminderCron() {
  cron.schedule("* * * * *", async () => {
    const nowUtc = DateTime.utc();

    const reminders = await db
      .select({
        habitName: habits.name,
        reminderTime: habitReminders.reminderTime,
        userId: users.id,
        timezone: users.timezone,
      })
      .from(habitReminders)
      .innerJoin(habits, eq(habits.id, habitReminders.habitId))
      .innerJoin(users, eq(users.id, habits.userId))
      .where(eq(habitReminders.isActive, true));

    const messages: any[] = [];

    for (const r of reminders) {
      const userNow = nowUtc.setZone(r.timezone);
      const currentTime = userNow.toFormat("HH:mm");

      if (currentTime === r.reminderTime) {
        const tokens = await db
          .select()
          .from(pushTokens)
          .where(eq(pushTokens.userId, r.userId));

        tokens.forEach((t) => {
          messages.push({
            to: t.token,
            title: "Habit Reminder",
            body: `Time to work on: ${r.habitName}`,
          });
        });
      }
    }

    await sendPushNotifications(messages);
  });
}

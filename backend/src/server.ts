import app from "./app.js";
import healthRoutes from "./routes/health.routes.js";
import { clerkAuth } from "./middleware/clerkAuth.js";
import authRoutes from "./routes/auth.routes.js";
import habitRoutes from "./routes/habit.routes.js";
import scheduleRoutes from "./routes/schedule.routes.js";
import unitRoutes from "./routes/unit.routes.js";
import reminderRoutes from "./routes/reminder.routes.js";
import logRoutes from "./routes/log.routes.js";
import streakRoutes from "./routes/streak.routes.js";
import evaluationRoutes from "./routes/evaluation.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import { startReminderCron } from "./cron/reminders.cron.js";
import { startEvaluationCron } from "./cron/evaluation.cron.js";
import rewardRoutes from "./routes/reward.routes.js";
import goalRoutes from "./routes/goal.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const PORT = process.env.PORT || 4000;

startReminderCron();
startEvaluationCron();

app.use(healthRoutes);

app.use(clerkAuth);

app.use(authRoutes);

app.use(habitRoutes);

app.use(scheduleRoutes);

app.use(unitRoutes);

app.use(reminderRoutes);

app.use(logRoutes);

app.use(streakRoutes);

app.use(evaluationRoutes);

app.use(notificationRoutes);

app.use(rewardRoutes);

app.use(goalRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

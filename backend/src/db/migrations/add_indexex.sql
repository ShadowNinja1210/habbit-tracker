-- Users
CREATE INDEX IF NOT EXISTS idx_users_id ON users(id);

-- Habits
CREATE INDEX IF NOT EXISTS idx_habits_user_active
ON habits(user_id, is_active);

-- Habit logs
CREATE INDEX IF NOT EXISTS idx_logs_habit_date
ON daily_habit_logs(habit_id, log_date);

-- Daily evaluations
CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_eval_unique
ON daily_evaluations(user_id, evaluation_date);

-- Streaks
CREATE UNIQUE INDEX IF NOT EXISTS idx_streaks_user
ON streaks(user_id);

-- Rewards
CREATE INDEX IF NOT EXISTS idx_rewards_user
ON rewards(user_id);

-- Push tokens
CREATE INDEX IF NOT EXISTS idx_push_tokens_user
ON push_tokens(user_id);

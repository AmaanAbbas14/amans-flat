const pool = require("../config/db");
const notificationQueries = require("../queries/notificationQueries");
const { sendToTokens } = require("../services/fcm");

async function listNotifications(req, res) {
  const result = await pool.query(notificationQueries.listNotifications);
  res.json(result.rows);
}

async function createNotification(req, res) {
  const { title, message } = req.body;
  if (!title || !message) return res.status(400).json({ error: "Missing fields" });
  const result = await pool.query(notificationQueries.insertNotification, [title, message]);
  const tokensRes = await pool.query("SELECT token FROM notification_tokens");
  const tokens = tokensRes.rows.map((r) => r.token);
  const pushResult = await sendToTokens(tokens, { title, message });
  res.status(201).json({ notification: result.rows[0], push: { success: pushResult.successCount, failure: pushResult.failureCount } });
}

async function saveNotificationToken(req, res) {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Missing token" });

  await pool.query(
    "INSERT INTO notification_tokens (user_id, token) VALUES ($1,$2) ON CONFLICT (token) DO UPDATE SET user_id = EXCLUDED.user_id",
    [req.user.id, token]
  );

  res.status(201).json({ saved: true });
}

module.exports = { listNotifications, createNotification, saveNotificationToken };

module.exports = {
  insertNotification: `INSERT INTO notifications (title, message) VALUES ($1,$2) RETURNING *`,
  listNotifications: `SELECT * FROM notifications ORDER BY created_at DESC`
};

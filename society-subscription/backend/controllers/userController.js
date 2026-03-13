const pool = require("../config/db");
const userQueries = require("../queries/userQueries");
const paymentQueries = require("../queries/paymentQueries");
const bcrypt = require("bcryptjs");

async function userDashboard(req, res) {
  const userId = req.user.id;
  const userRes = await pool.query(userQueries.findById, [userId]);
  const user = userRes.rows[0];

  const pending = await pool.query(
    "SELECT COUNT(*) AS count, COALESCE(SUM(amount),0) AS total FROM monthly_records WHERE flat_id=$1 AND status='PENDING'",
    [user.flat_id]
  );
  const history = await pool.query(paymentQueries.getPaymentsByFlat, [user.flat_id]);

  res.json({
    user,
    pending: pending.rows[0],
    history: history.rows
  });
}

async function subscriptionHistory(req, res) {
  const userId = req.user.id;
  const userRes = await pool.query(userQueries.findById, [userId]);
  const user = userRes.rows[0];

  const records = await pool.query(
    `SELECT mr.*, p.id AS payment_id, p.transaction_id, p.payment_mode AS payment_mode_paid, p.created_at AS payment_created_at
     FROM monthly_records mr
     LEFT JOIN payments p ON p.flat_id = mr.flat_id AND p.month = mr.month AND p.year = mr.year
     WHERE mr.flat_id=$1
     ORDER BY mr.year DESC, mr.month DESC`,
    [user.flat_id]
  );
  res.json(records.rows);
}

async function paymentReceipt(req, res) {
  const result = await pool.query(paymentQueries.getPaymentReceipt, [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: "Not found" });
  res.json(result.rows[0]);
}

async function updateProfile(req, res) {
  const { name, email, phone } = req.body;
  const result = await pool.query(userQueries.updateProfile, [name, email, phone, req.user.id]);
  res.json(result.rows[0]);
}

async function changePassword(req, res) {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) return res.status(400).json({ error: "Missing fields" });

  const userRes = await pool.query("SELECT * FROM users WHERE id = $1", [req.user.id]);
  const user = userRes.rows[0];
  const ok = await bcrypt.compare(current_password, user.password || "");
  if (!ok) return res.status(401).json({ error: "Invalid password" });

  const hash = await bcrypt.hash(new_password, 10);
  await pool.query("UPDATE users SET password=$1 WHERE id=$2", [hash, req.user.id]);
  res.json({ updated: true });
}

module.exports = { userDashboard, subscriptionHistory, paymentReceipt, updateProfile, changePassword };

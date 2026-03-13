const pool = require("../config/db");
const userQueries = require("../queries/userQueries");
const bcrypt = require("bcryptjs");

async function dashboardStats(req, res) {
  const totalFlats = await pool.query("SELECT COUNT(*) FROM flats WHERE is_active = true");
  const totalCollected = await pool.query("SELECT COALESCE(SUM(amount),0) AS total FROM payments");
  const pendingPayments = await pool.query("SELECT COUNT(*) FROM monthly_records WHERE status = 'PENDING'");
  const pendingList = await pool.query(
    `SELECT mr.id, mr.month, mr.year, mr.amount, mr.status, f.flat_number, f.owner_name
     FROM monthly_records mr
     JOIN flats f ON f.id = mr.flat_id
     WHERE mr.status = 'PENDING'
     ORDER BY mr.year DESC, mr.month DESC
     LIMIT 10`
  );
  const recentPayments = await pool.query(
    `SELECT p.id, p.month, p.year, p.amount, p.payment_mode, p.transaction_id, p.created_at, f.flat_number
     FROM payments p
     JOIN flats f ON f.id = p.flat_id
     ORDER BY p.created_at DESC
     LIMIT 10`
  );

  res.json({
    totalFlats: Number(totalFlats.rows[0].count),
    totalCollected: Number(totalCollected.rows[0].total),
    pendingPayments: Number(pendingPayments.rows[0].count),
    pendingList: pendingList.rows,
    recentPayments: recentPayments.rows
  });
}

async function updateAdminProfile(req, res) {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) return res.status(400).json({ error: "Missing fields" });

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

module.exports = { dashboardStats, updateAdminProfile, changePassword };

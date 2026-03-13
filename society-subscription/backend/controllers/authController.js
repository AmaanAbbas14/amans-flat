const bcrypt = require("bcryptjs");
const { signToken } = require("../services/jwt");
const pool = require("../config/db");
const userQueries = require("../queries/userQueries");

async function adminLogin(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  const result = await pool.query(userQueries.findByEmail, [email]);
  const user = result.rows[0];
  if (!user || user.role !== "admin") return res.status(401).json({ error: "Invalid admin" });

  const ok = await bcrypt.compare(password, user.password || "");
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, flat_id: user.flat_id } });
}

async function userLogin(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  const result = await pool.query(userQueries.findByEmail, [email]);
  const user = result.rows[0];
  if (!user || user.role !== "resident") return res.status(401).json({ error: "Invalid user" });

  const ok = await bcrypt.compare(password, user.password || "");
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, flat_id: user.flat_id } });
}

module.exports = { adminLogin, userLogin };

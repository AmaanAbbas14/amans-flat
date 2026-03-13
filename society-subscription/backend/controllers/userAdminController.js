const bcrypt = require("bcryptjs");
const pool = require("../config/db");

async function createResident(req, res) {
  const { name, email, phone, password, flat_id } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rows[0]) return res.status(409).json({ error: "Email already exists" });

  const hash = await bcrypt.hash(password, 10);
  if (flat_id) {
    const check = await pool.query("SELECT id FROM users WHERE flat_id = $1", [flat_id]);
    if (check.rows[0]) return res.status(409).json({ error: "Flat already assigned" });
  }

  const result = await pool.query(
    "INSERT INTO users (name, email, password, role, phone, flat_id) VALUES ($1,$2,$3,'resident',$4,$5) RETURNING id, name, email, role, phone, flat_id",
    [name, email, hash, phone || null, flat_id || null]
  );

  res.status(201).json(result.rows[0]);
}

async function listResidents(req, res) {
  const unassigned = req.query.unassigned === "true";
  const role = req.query.role || "resident";
  const sql = unassigned
    ? "SELECT id, name, email, phone, flat_id FROM users WHERE role = $1 AND flat_id IS NULL ORDER BY id DESC"
    : "SELECT id, name, email, phone, flat_id FROM users WHERE role = $1 ORDER BY id DESC";
  const result = await pool.query(sql, [role]);
  res.json(result.rows);
}

module.exports = { createResident, listResidents };

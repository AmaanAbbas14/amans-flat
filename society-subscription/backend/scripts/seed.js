require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

async function seed() {
  const adminPass = "pass123";
  const userPass = "pass123";
  const adminHash = bcrypt.hashSync(adminPass, 10);
  const userHash = bcrypt.hashSync(userPass, 10);

  await pool.query("DELETE FROM payments");
  await pool.query("DELETE FROM monthly_records");
  await pool.query("DELETE FROM users");
  await pool.query("DELETE FROM flats");
  await pool.query("DELETE FROM subscription_plans");
  await pool.query("DELETE FROM notifications");

  const flatRes = await pool.query(
    "INSERT INTO flats (flat_number, owner_name, email, phone, flat_type) VALUES ($1,$2,$3,$4,$5) RETURNING id",
    ["A-101", "Resident One", "res@example.com", "9999999999", "2BHK"]
  );
  const flatId = flatRes.rows[0].id;

  await pool.query(
    "INSERT INTO users (name, email, password, role, phone) VALUES ($1,$2,$3,$4,$5)",
    ["Admin One", "admin@example.com", adminHash, "admin", "8888888888"]
  );

  await pool.query(
    "INSERT INTO users (name, email, password, role, phone, flat_id) VALUES ($1,$2,$3,$4,$5,$6)",
    ["Resident One", "res@example.com", userHash, "resident", "9999999999", flatId]
  );

  await pool.query(
    "INSERT INTO subscription_plans (flat_type, monthly_amount, effective_from) VALUES ($1,$2,CURRENT_DATE)",
    ["2BHK", 1500]
  );

  console.log("Seed complete. Admin/User password: pass123");
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

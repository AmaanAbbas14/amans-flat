const pool = require("../config/db");
const monthlyQueries = require("../queries/monthlyQueries");
const subscriptionQueries = require("../queries/subscriptionQueries");

async function listMonthlyRecords(req, res) {
  const { month, year } = req.query;
  if (!month || !year) return res.status(400).json({ error: "month and year required" });
  const result = await pool.query(monthlyQueries.getRecordsByMonth, [month, year]);
  res.json(result.rows);
}

async function generateMonthlyRecords(req, res) {
  const { month, year } = req.body;
  if (!month || !year) return res.status(400).json({ error: "month and year required" });

  const flats = await pool.query("SELECT * FROM flats WHERE is_active = true");
  let created = 0;

  for (const flat of flats.rows) {
    const existing = await pool.query(monthlyQueries.getRecordByFlatMonth, [flat.id, month, year]);
    if (existing.rows[0]) continue;

    const plan = await pool.query(subscriptionQueries.getPlanForMonth, [flat.flat_type, `${year}-${String(month).padStart(2, "0")}-01`]);
    const amount = plan.rows[0] ? plan.rows[0].monthly_amount : 0;

    const record = await pool.query(monthlyQueries.insertRecord, [flat.id, month, year, amount]);
    if (record.rows[0]) created += 1;
  }

  res.status(201).json({ created });
}

async function markPaid(req, res) {
  const { payment_mode } = req.body;
  const result = await pool.query(monthlyQueries.markPaid, [payment_mode || "CASH", req.params.id]);
  res.json(result.rows[0]);
}

module.exports = { listMonthlyRecords, generateMonthlyRecords, markPaid };

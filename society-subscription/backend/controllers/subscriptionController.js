const pool = require("../config/db");
const subscriptionQueries = require("../queries/subscriptionQueries");

async function listPlans(req, res) {
  const result = await pool.query(subscriptionQueries.getPlans);
  res.json(result.rows);
}

async function updatePlan(req, res) {
  const { flat_type, monthly_amount, effective_from } = req.body;
  if (!flat_type || !monthly_amount || !effective_from) {
    return res.status(400).json({ error: "Missing fields" });
  }

  await pool.query(subscriptionQueries.closeActivePlan, [effective_from, flat_type]);
  const result = await pool.query(subscriptionQueries.insertPlan, [flat_type, monthly_amount, effective_from]);
  res.status(201).json(result.rows[0]);
}

module.exports = { listPlans, updatePlan };

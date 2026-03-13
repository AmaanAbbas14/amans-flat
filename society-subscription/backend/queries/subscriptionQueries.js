module.exports = {
  getPlans: `SELECT * FROM subscription_plans WHERE effective_to IS NULL ORDER BY flat_type`,
  getPlanForMonth: `SELECT * FROM subscription_plans
    WHERE flat_type=$1 AND effective_from <= $2 AND (effective_to IS NULL OR effective_to >= $2)
    ORDER BY effective_from DESC LIMIT 1`,
  closeActivePlan: `UPDATE subscription_plans SET effective_to=$1 WHERE flat_type=$2 AND effective_to IS NULL`,
  insertPlan: `INSERT INTO subscription_plans (flat_type, monthly_amount, effective_from)
    VALUES ($1,$2,$3) RETURNING *`
};

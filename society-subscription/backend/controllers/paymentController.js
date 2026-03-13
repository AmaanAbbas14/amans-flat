const pool = require("../config/db");
const paymentQueries = require("../queries/paymentQueries");
const monthlyQueries = require("../queries/monthlyQueries");
const { createOrder, verifyPaymentSignature, verifyWebhookSignature } = require("../services/razorpay");

async function manualPayment(req, res) {
  const { flat_id, month, year, amount, payment_mode } = req.body;
  if (!flat_id || !month || !year || !amount) return res.status(400).json({ error: "Missing fields" });

  const record = await pool.query(monthlyQueries.getRecordByFlatMonth, [flat_id, month, year]);
  if (!record.rows[0]) return res.status(404).json({ error: "Monthly record missing" });
  if (record.rows[0].status === "PAID") return res.status(409).json({ error: "Already paid" });

  const payment = await pool.query(paymentQueries.insertPayment, [flat_id, month, year, amount, payment_mode || "CASH", `MANUAL-${Date.now()}`]);
  await pool.query(monthlyQueries.markPaid, [payment_mode || "CASH", record.rows[0].id]);

  res.status(201).json(payment.rows[0]);
}

async function createRazorpayOrder(req, res) {
  const { flat_id, month, year } = req.body;
  if (!flat_id || !month || !year) return res.status(400).json({ error: "Missing fields" });

  const record = await pool.query(monthlyQueries.getRecordByFlatMonth, [flat_id, month, year]);
  if (!record.rows[0]) return res.status(404).json({ error: "Monthly record missing" });
  if (record.rows[0].status === "PAID") return res.status(409).json({ error: "Already paid" });

  const amount = record.rows[0].amount;
  const order = await createOrder({
    amount,
    receipt: `${flat_id}-${month}-${year}`,
    notes: { flat_id, month, year }
  });
  res.json({ order });
}

async function verifyRazorpayPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, flat_id, month, year } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: "Missing signature data" });
  }

  const ok = verifyPaymentSignature({
    order_id: razorpay_order_id,
    payment_id: razorpay_payment_id,
    signature: razorpay_signature
  });
  if (!ok) return res.status(400).json({ error: "Invalid signature" });

  const existing = await pool.query(paymentQueries.getPaymentByTxn, [razorpay_payment_id]);
  if (existing.rows[0]) return res.status(409).json({ error: "Duplicate payment" });

  const record = await pool.query(monthlyQueries.getRecordByFlatMonth, [flat_id, month, year]);
  if (!record.rows[0]) return res.status(404).json({ error: "Monthly record missing" });
  const amount = record.rows[0].amount;

  const payment = await pool.query(paymentQueries.insertPayment, [flat_id, month, year, amount, "ONLINE", razorpay_payment_id]);
  if (record.rows[0] && record.rows[0].status !== "PAID") {
    await pool.query(monthlyQueries.markPaid, ["ONLINE", record.rows[0].id]);
  }

  res.json(payment.rows[0]);
}

// Razorpay webhook for async updates
async function razorpayWebhook(req, res) {
  const signature = req.headers["x-razorpay-signature"];
  const rawBody = req.rawBody;

  if (!verifyWebhookSignature(rawBody, signature)) {
    return res.status(400).json({ error: "Invalid webhook signature" });
  }

  const event = req.body.event;
  if (event === "payment.captured") {
    const paymentEntity = req.body.payload.payment.entity;
    const txnId = paymentEntity.id;

    const existing = await pool.query(paymentQueries.getPaymentByTxn, [txnId]);
    if (!existing.rows[0]) {
      const notes = paymentEntity.notes || {};
      const flat_id = notes.flat_id;
      const month = notes.month;
      const year = notes.year;
      const amount = paymentEntity.amount / 100;

      if (flat_id && month && year) {
        await pool.query(paymentQueries.insertPayment, [flat_id, month, year, amount, "ONLINE", txnId]);
        const record = await pool.query(monthlyQueries.getRecordByFlatMonth, [flat_id, month, year]);
        if (record.rows[0] && record.rows[0].status !== "PAID") {
          await pool.query(monthlyQueries.markPaid, ["ONLINE", record.rows[0].id]);
        }
      }
    }
  }

  res.json({ received: true });
}

module.exports = { manualPayment, createRazorpayOrder, verifyRazorpayPayment, razorpayWebhook };

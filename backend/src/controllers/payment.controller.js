const { query, getClient } = require("../db/query");
const paymentQueue = require("../queues/paymentQueue");
const { v4: uuidv4 } = require("uuid");

exports.createPayment = async (req, res) => {
  try {
    const { order_id, method, vpa } = req.body;
    const idempotencyKey = req.header("Idempotency-Key");
    const merchant = req.merchant;

    const allowedMethods = ["upi", "card", "credit_card", "debit_card"];

    if (!order_id || !method || !allowedMethods.includes(method)) {
      return res.status(400).json({
        error: { code: "BAD_REQUEST_ERROR", description: "Invalid or missing payment method" }
      });
    }

    // =========================
    // ✅ IDEMPOTENCY CHECK
    // =========================
    if (idempotencyKey) {
      const existing = await query(
        "SELECT response FROM idempotency_keys WHERE key = $1",
        [idempotencyKey]
      );

      if (existing.rows.length > 0) {
        // Return same response again (proof of idempotency)
        return res.status(200).json(existing.rows[0].response);
      }
    }

    // =========================
    // Create new payment
    // =========================
    const paymentId = "pay_" + uuidv4().replace(/-/g, "").slice(0, 16);

    const insert = await query(
      `INSERT INTO payments 
       (id, order_id, merchant_id, amount, method, vpa, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending')
       RETURNING *`,
      [paymentId, order_id, merchant.id, 50000, method, vpa || null]
    );

    const payment = insert.rows[0];

    await paymentQueue.add("process-payment", { paymentId });

    const responseBody = {
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      vpa: payment.vpa,
      status: payment.status,
      created_at: payment.created_at
    };

    // =========================
    // ✅ Store response for idempotency
    // =========================
    if (idempotencyKey) {
      await query(
        `INSERT INTO idempotency_keys (key, response)
         VALUES ($1, $2)
         ON CONFLICT (key) DO NOTHING`,
        [idempotencyKey, responseBody]
      );
    }

    res.status(201).json(responseBody);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
};

exports.capturePayment = async (req, res) => {
  const merchant = req.merchant;
  const { id } = req.params;

  const result = await query(
    `UPDATE payments
     SET captured = true, updated_at = NOW()
     WHERE id = $1 AND merchant_id = $2
     RETURNING *`,
    [id, merchant.id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: "Payment not found" });
  }

  res.json(result.rows[0]);
};

exports.getPayments = async (req, res) => {
  const merchant = req.merchant;

  const result = await query(
    `SELECT id, order_id, amount, method, status, created_at
     FROM payments
     WHERE merchant_id = $1
     ORDER BY created_at DESC`,
    [merchant.id]
  );

  res.json({ payments: result.rows });
};

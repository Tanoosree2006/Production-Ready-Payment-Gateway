const { query, getClient } = require("../db/query");
const { v4: uuidv4 } = require("uuid");
const refundQueue = require("../queues/refundQueue");


// CREATE REFUND
exports.createRefund = async (req, res) => {
  const client = await getClient();

  try {
    const merchant = req.merchant;
    const paymentId = req.params.id;
    const { amount, reason } = req.body;

    if (!paymentId) {
      return res.status(400).json({ error: "Payment ID is required" });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Valid refund amount is required" });
    }

    await client.query("BEGIN");

    // 🔒 Lock payment row
    const paymentResult = await client.query(
      `SELECT id, amount, status, merchant_id
       FROM payments
       WHERE id = $1 AND merchant_id = $2
       FOR UPDATE`,
      [paymentId, merchant.id]
    );

    if (paymentResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Payment not found" });
    }

    const payment = paymentResult.rows[0];

    // Validate payment status
    if (payment.status !== "success") {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: "Only successful payments can be refunded"
      });
    }

    // Calculate total refunded
    const refundSumResult = await client.query(
      `SELECT COALESCE(SUM(amount),0) AS total_refunded
       FROM refunds
       WHERE payment_id = $1`,
      [paymentId]
    );

    const totalRefunded = parseFloat(refundSumResult.rows[0].total_refunded);

    if (totalRefunded + amount > payment.amount) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        error: "Refund amount exceeds remaining refundable balance"
      });
    }

    const refundId = "rfnd_" + uuidv4().replace(/-/g, "").slice(0, 12);

    const insertResult = await client.query(
      `INSERT INTO refunds
       (id, payment_id, merchant_id, amount, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, payment_id, amount, status, created_at`,
      [refundId, paymentId, merchant.id, amount, reason || null]
    );

    await client.query("COMMIT");

    await refundQueue.add("process-refund", { refundId });

    res.status(201).json(insertResult.rows[0]);

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Refund error:", err);
    res.status(500).json({ error: "Failed to create refund" });
  } finally {
    client.release();
  }
};


// GET REFUNDS
exports.getRefunds = async (req, res) => {
  try {
    const merchant = req.merchant;

    const result = await query(
      `SELECT id, payment_id, amount, reason, status, created_at
       FROM refunds
       WHERE merchant_id = $1
       ORDER BY created_at DESC`,
      [merchant.id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error("Get refunds error:", err);
    res.status(500).json({ error: "Failed to fetch refunds" });
  }
};
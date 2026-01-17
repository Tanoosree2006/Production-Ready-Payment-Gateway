const { query } = require("../db/query");
const { v4: uuidv4 } = require("uuid");
const refundQueue = require("../queues/refundQueue");

exports.createRefund = async (req, res) => {
  try {
    const merchant = req.merchant;
    const paymentId = req.params.id;
    const { reason } = req.body;

    if (!paymentId) {
      return res.status(400).json({ error: "Payment ID is required" });
    }

    const refundId = "rfnd_" + uuidv4().replace(/-/g, "").slice(0, 12);

    // IMPORTANT: also validate merchant_id
    const result = await query(
      `INSERT INTO refunds (id, payment_id, merchant_id, amount, reason, status)
       SELECT $1, id, merchant_id, amount, $2, 'pending'
       FROM payments
       WHERE id = $3 AND merchant_id = $4
       RETURNING *`,
      [refundId, reason || null, paymentId, merchant.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // enqueue async refund worker
    await refundQueue.add("process-refund", { refundId });

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Refund error:", err);
    res.status(500).json({ error: "Failed to create refund" });
  }
};

exports.getRefunds = async (req, res) => {
  try {
    const merchant = req.merchant;

    const result = await query(
      `SELECT id, payment_id, amount, status, created_at
       FROM refunds
       WHERE merchant_id = $1
       ORDER BY created_at DESC`,
      [merchant.id]
    );

    res.json({ refunds: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch refunds" });
  }
};

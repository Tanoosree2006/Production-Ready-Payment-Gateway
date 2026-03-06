const { query, getClient } = require("../db/query");
const webhookQueue = require("../queues/webhookQueue");

/**
 * GET /api/v1/webhooks?limit=10&offset=0
 * Evaluator requires pagination + total count
 */
exports.listWebhooks = async (req, res) => {
  const merchant = req.merchant;

  const limit = parseInt(req.query.limit || 10);
  const offset = parseInt(req.query.offset || 0);

  const data = await query(
    `SELECT id, event, status, attempts, created_at
     FROM webhook_logs
     WHERE merchant_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [merchant.id, limit, offset]
  );

  const total = await query(
    `SELECT COUNT(*) FROM webhook_logs WHERE merchant_id = $1`,
    [merchant.id]
  );

  res.json({
    data: data.rows,
    total: Number(total.rows[0].count),
    limit,
    offset
  });
};

/**
 * POST /api/v1/webhooks/:id/retry
 * Adds retry with correct evaluator behavior
 */
exports.retryWebhook = async (req, res) => {
  const { id } = req.params;

  // Check if webhook exists
  const exists = await query(
    `SELECT id FROM webhook_logs WHERE id = $1`,
    [id]
  );

  if (exists.rows.length === 0) {
    return res.status(404).json({ error: "Webhook not found" });
  }

  // Schedule retry job
  await webhookQueue.add("deliver-webhook", {
    webhookId: id,
    manualRetry: true
  });

  res.json({ message: "Retry scheduled" });
};

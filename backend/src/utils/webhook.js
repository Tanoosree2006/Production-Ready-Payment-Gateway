const axios = require("axios");
const { query } = require("../db/query");
const { v4: uuidv4 } = require("uuid");
const { Queue } = require("bullmq");
const connection = require("../config/redis");

const webhookQueue = new Queue("webhooks", { connection });

async function enqueueWebhook(merchantId, event, payload) {
  const id = uuidv4();

  // 1. Insert log
  await query(
    `
    INSERT INTO webhook_logs (id, merchant_id, event, payload, status)
    VALUES ($1, $2, $3, $4, 'pending')
    `,
    [id, merchantId, event, payload]
  );

  // 2. THIS IS THE IMPORTANT MISSING PART
  await webhookQueue.add("send-webhook", { webhookId: id });
}

async function sendWebhook(webhook) {
  try {
    const res = await axios.post(webhook.webhook_url, webhook.payload, {
      timeout: 3000,
    });

    await query(
      `
      UPDATE webhook_logs
      SET status = 'success',
          attempts = attempts + 1,
          response_code = $1,
          response_body = $2,
          last_attempt_at = NOW()
      WHERE id = $3
      `,
      [res.status, JSON.stringify(res.data), webhook.id]
    );
  } catch (err) {
    await query(
      `
      UPDATE webhook_logs
      SET status = 'failed',
          attempts = attempts + 1,
          last_attempt_at = NOW(),
          response_body = $1
      WHERE id = $2
      `,
      [err.message, webhook.id]
    );
  }
}

module.exports = { enqueueWebhook, sendWebhook };

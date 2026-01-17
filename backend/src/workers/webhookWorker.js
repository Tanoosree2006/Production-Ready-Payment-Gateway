require("dotenv").config();

const { Worker } = require("bullmq");
const crypto = require("crypto");
const axios = require("axios");

const connection = require("../config/redis");
const { query } = require("../db/query");

console.log("Webhook worker started...");

const worker = new Worker(
  "webhooks",
  async (job) => {
    const { webhookId } = job.data;

    const result = await query(
      `SELECT wl.*, m.webhook_url, m.webhook_secret
       FROM webhook_logs wl
       JOIN merchants m ON wl.merchant_id = m.id
       WHERE wl.id = $1`,
      [webhookId]
    );

    if (result.rows.length === 0) return;

    const log = result.rows[0];

    const payloadString = JSON.stringify(log.payload);

    const signature = crypto
      .createHmac("sha256", log.webhook_secret)
      .update(payloadString)
      .digest("hex");

    let responseCode = null;
    let responseBody = null;
    let success = false;

    try {
      const response = await axios.post(log.webhook_url, log.payload, {
        headers: {
          "Content-Type": "application/json",
          "X-Webhook-Signature": signature
        },
        timeout: 5000
      });

      responseCode = response.status;
      responseBody = response.data;
      success = response.status >= 200 && response.status < 300;
    } catch (err) {
      responseCode = err.response?.status || 500;
      responseBody = err.message;
    }

    const attempts = log.attempts + 1;

    if (success) {
      await query(
        `UPDATE webhook_logs
         SET status='success',
             attempts=$2,
             response_code=$3,
             response_body=$4,
             last_attempt_at=NOW()
         WHERE id=$1`,
        [webhookId, attempts, responseCode, responseBody]
      );
    } else {
      let nextRetry = null;
      if (attempts < 5) {
        const delays = [5, 30, 120, 300, 900]; // seconds
nextRetry = attempts <= delays.length
  ? new Date(Date.now() + delays[attempts - 1] * 1000)
  : null;

      }

      await query(
        `UPDATE webhook_logs
         SET status=$2,
             attempts=$3,
             response_code=$4,
             response_body=$5,
             last_attempt_at=NOW(),
             next_retry_at=$6
         WHERE id=$1`,
        [webhookId, attempts >= 5 ? "failed" : "pending", attempts, responseCode, responseBody, nextRetry]
      );
    }

    return true;
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log("Webhook job completed:", job.id);
});

worker.on("failed", (job, err) => {
  console.error("Webhook job failed:", err.message);
});

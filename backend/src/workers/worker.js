const { Worker } = require("bullmq");
const { query } = require("../db/query");
const { enqueueWebhook } = require("../utils/webhook");
const Redis = require("ioredis");

const connection = new Redis(process.env.REDIS_URL || "redis://redis_gateway:6379", {
  maxRetriesPerRequest: null,
});

const worker = new Worker(
  "payments",
  async (job) => {
    const { paymentId } = job.data;

    console.log("Processing payment:", paymentId);

    const result = await query("SELECT * FROM payments WHERE id = $1", [
      paymentId,
    ]);

    const payment = result.rows[0];
    if (!payment) throw new Error("Payment not found");

    await query(
      "UPDATE payments SET status = 'success', updated_at = NOW() WHERE id = $1",
      [paymentId]
    );

    const payload = {
      event: "payment.success",
      timestamp: Date.now(),
      data: {
        payment: {
          id: payment.id,
          order_id: payment.order_id,
          amount: payment.amount,
          currency: payment.currency,
          method: payment.method,
          vpa: payment.vpa,
          status: "success",
          created_at: payment.created_at,
        },
      },
    };

    await enqueueWebhook(payment.merchant_id, "payment.success", payload);

    return { success: true };
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});

console.log("Worker started and listening for jobs...");

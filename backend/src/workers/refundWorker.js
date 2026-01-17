require("dotenv").config();
const { Worker } = require("bullmq");
const connection = require("../config/redis");
const { query } = require("../db/query");

console.log("Refund worker started...");

const worker = new Worker(
  "refunds",
  async (job) => {
    const { refundId } = job.data;

    console.log("Processing refund:", refundId);

    await new Promise(r => setTimeout(r, 3000)); // simulate delay

    await query(
      `UPDATE refunds
       SET status='processed', processed_at=NOW()
       WHERE id=$1`,
      [refundId]
    );

    return true;
  },
  { connection }
);

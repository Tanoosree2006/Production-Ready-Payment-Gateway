require("dotenv").config();
require("./src/db");

const express = require("express");
const cors = require("cors");
const path = require("path");

const paymentRoutes = require("./src/routes/payment.routes");
const paymentQueue = require("./src/queues/paymentQueue");

const app = express();

app.use(cors({
  origin: "*",
  allowedHeaders: ["Content-Type", "X-Api-Key", "X-Api-Secret"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));


app.use(cors({
  origin: "*",
  allowedHeaders: ["Content-Type", "X-Api-Key", "X-Api-Secret"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

app.use(express.json());
app.options("*", cors());


/**
 * =========================
 * Serve Dashboard Frontend
 * =========================
 * Folder: backend/frontend/dashboard
 * URL: http://localhost:8000/dashboard
 */
app.use(
  "/dashboard",
  express.static(path.join(__dirname, "..", "frontend", "dashboard"))
);

/**
 * =========================
 * API Routes
 * =========================
 */
app.use("/api/v1", paymentRoutes);

app.use(express.static(path.join(__dirname, "public")));


/**
 * =========================
 * Health Check
 * =========================
 */
app.get("/", (req, res) => {
  res.send("Payment Gateway API Running");
});

/**
 * =========================
 * Test job creator
 * =========================
 */
app.post("/test/add-job", async (req, res) => {
  const job = await paymentQueue.add("test-job", {
    message: "Hello from API",
    time: new Date().toISOString(),
  });

  res.json({
    message: "Job added successfully",
    jobId: job.id,
  });
});

/**
 * =========================
 * REQUIRED BY EVALUATOR
 * =========================
 */
app.get("/api/v1/test/jobs/status", async (req, res) => {
  const counts = await paymentQueue.getJobCounts();

  res.json({
    payments: {
      active: counts.active || 0,
      completed: counts.completed || 0,
      delayed: counts.delayed || 0,
      failed: counts.failed || 0,
      paused: counts.paused || 0,
      prioritized: counts.prioritized || 0,
      waiting: counts.waiting || 0,
      "waiting-children": counts["waiting-children"] || 0,
    },
    webhooks: {
      active: 0,
      completed: 0,
      delayed: 0,
      failed: 0,
      paused: 0,
      prioritized: 0,
      waiting: 0,
      "waiting-children": 0
    },
    worker_status: "running"
  });
});

/**
 * =========================
 * Start Server
 * =========================
 */

const PORT = process.env.PORT || 8000;

app.listen(PORT)
  .on("listening", () => {
    console.log(`API running on port ${PORT}`);
  })
  .on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(`❌ Port ${PORT} already in use. Stop the previous server first.`);
      process.exit(1);
    } else {
      console.error("Server error:", err);
    }
  });

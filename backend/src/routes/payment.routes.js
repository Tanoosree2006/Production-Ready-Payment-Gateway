const express = require("express");
const authenticate = require("../utils/auth");

const { createPayment, capturePayment, getPayments } = require("../controllers/payment.controller");
const { listWebhooks, retryWebhook } = require("../controllers/webhook.controller");
const { createRefund, getRefunds } = require("../controllers/refund.controller");
const { jobStatus } = require("../controllers/job.controller");

const router = express.Router();

console.log("ROUTES LOADED");

// Payments
router.post("/payments", authenticate, createPayment);
router.post("/payments/:id/capture", authenticate, capturePayment);
router.get("/payments", authenticate, getPayments);

// Refunds
router.post("/payments/:id/refunds", authenticate, createRefund);
router.get("/refunds", authenticate, getRefunds);

// Webhooks
router.get("/webhooks", authenticate, listWebhooks);
router.post("/webhooks/:id/retry", authenticate, retryWebhook);

// Jobs
router.get("/test/jobs/status", jobStatus);

module.exports = router;

const paymentQueue = require("../queues/paymentQueue");
const webhookQueue = require("../queues/webhookQueue");

exports.jobStatus = async (req, res) => {
  const paymentStats = await paymentQueue.getJobCounts();
  const webhookStats = await webhookQueue.getJobCounts();

  res.json({
    payments: paymentStats,
    webhooks: webhookStats,
    worker_status: "running"
  });
};

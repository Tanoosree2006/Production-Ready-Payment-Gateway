const { Queue } = require("bullmq");
const connection = require("../config/redis");

const webhookQueue = new Queue("webhooks", { connection });

module.exports = webhookQueue;

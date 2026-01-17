const { Queue } = require("bullmq");
const connection = require("../config/redis");

const refundQueue = new Queue("refunds", { connection });

module.exports = refundQueue;

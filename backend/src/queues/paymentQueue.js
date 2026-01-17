const { Queue } = require("bullmq");
const connection = require("../config/redis");

const paymentQueue = new Queue("payments", {
  connection,
});

module.exports = paymentQueue;

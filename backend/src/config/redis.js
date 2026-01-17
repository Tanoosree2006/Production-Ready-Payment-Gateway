const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://redis_gateway:6379";
const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,   // REQUIRED for BullMQ
  enableReadyCheck: false,
});

connection.on("connect", () => {
  console.log("Redis connected");
});

connection.on("error", (err) => {
  console.error("Redis error:", err.message);
});

module.exports = connection;

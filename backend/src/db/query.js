const pool = require("./index");

async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

async function getClient() {
  const client = await pool.connect();
  return client;
}

module.exports = { query, getClient };
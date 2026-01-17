const pool = require("./index");

async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

module.exports = { query };

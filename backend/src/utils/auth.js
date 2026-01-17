const { query } = require("../db/query");

async function authenticate(req, res, next) {
  const apiKey = req.header("X-Api-Key");
  const apiSecret = req.header("X-Api-Secret");

  if (!apiKey || !apiSecret) {
    return res.status(401).json({
      error: { code: "AUTH_ERROR", description: "Missing API credentials" }
    });
  }

  const result = await query(
    "SELECT * FROM merchants WHERE api_key = $1 AND api_secret = $2",
    [apiKey, apiSecret]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({
      error: { code: "AUTH_ERROR", description: "Invalid API credentials" }
    });
  }

  req.merchant = result.rows[0];
  next();
}

module.exports = authenticate;

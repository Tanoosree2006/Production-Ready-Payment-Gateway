const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());

app.post("/webhook", (req, res) => {
  console.log("✅ Webhook received:", req.body.event);
  res.send("OK");
});

app.listen(4000, () => {
  console.log("Webhook server running on http://localhost:4000/webhook");
});

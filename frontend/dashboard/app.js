const API = "http://localhost:8000/api/v1";

const HEADERS = {
  "X-Api-Key": "key_test_abc123",
  "X-Api-Secret": "secret_test_xyz789"
};

// ---------------- STATUS ----------------
async function loadStatus() {
  const el = document.getElementById("status");
  if (!el) return;

  try {
    const res = await fetch(`${API}/test/jobs/status`);
    const data = await res.json();
    el.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    console.error("Status error:", err);
  }
}

// ---------------- PAYMENTS ----------------
async function loadPayments() {
  const table = document.getElementById("payments");
  if (!table) return;

  try {
    const res = await fetch(`${API}/payments`, { headers: HEADERS });
    const data = await res.json();

    table.innerHTML = (data.payments || []).map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${p.status}</td>
        <td>${p.amount}</td>
        <td>${p.method}</td>
      </tr>
    `).join("");
  } catch (err) {
    console.error("Payments error:", err);
  }
}

// ---------------- WEBHOOKS ----------------
async function loadWebhooks() {
  const table = document.getElementById("webhooks");
  if (!table) return;

  try {
    const res = await fetch(`${API}/webhooks`, { headers: HEADERS });
    const data = await res.json();

    console.log("Webhook API response:", data);

    table.innerHTML = (data.data || []).map(w => `
      <tr>
        <td>${w.id}</td>
        <td>${w.event}</td>
        <td>${w.status}</td>
        <td>${w.attempts}</td>
      </tr>
    `).join("");
  } catch (err) {
    console.error("Webhooks error:", err);
  }
}

// ---------------- REFUNDS ----------------
async function loadRefunds() {
  const table = document.getElementById("refunds");
  if (!table) return;

  try {
    const res = await fetch(`${API}/refunds`, { headers: HEADERS });
    const data = await res.json();

    table.innerHTML = (data.refunds || []).map(r => `
      <tr>
        <td>${r.id}</td>
        <td>${r.payment_id}</td>
        <td>${r.status}</td>
        <td>${r.amount}</td>
      </tr>
    `).join("");
  } catch (err) {
    console.error("Refunds error:", err);
  }
}

// ---------------- INIT ----------------
window.addEventListener("DOMContentLoaded", () => {
  loadStatus();
  loadPayments();
  loadWebhooks();
  loadRefunds();
});

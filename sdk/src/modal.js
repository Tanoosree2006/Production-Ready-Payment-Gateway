export function openModal(orderId) {
  if (document.querySelector("[data-test-id='payment-modal']")) return;

  const modal = document.createElement("div");
  modal.setAttribute("data-test-id", "payment-modal");
  modal.className = "pg-modal";

  const iframe = document.createElement("iframe");
  iframe.setAttribute("data-test-id", "payment-iframe");
  iframe.src = `http://localhost:8000/checkout.html?order_id=${orderId}&embedded=true`;

  const closeBtn = document.createElement("button");
  closeBtn.innerText = "×";
  closeBtn.className = "pg-close";
  closeBtn.onclick = () => closeModal();

  modal.appendChild(iframe);
  modal.appendChild(closeBtn);

  document.body.appendChild(modal);
}

export function closeModal() {
  const modal = document.querySelector("[data-test-id='payment-modal']");
  if (modal) modal.remove();
}

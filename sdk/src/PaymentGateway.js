export default class PaymentGateway {
  constructor({ key, orderId, onSuccess, onFailure }) {
    this.key = key;
    this.orderId = orderId;
    this.onSuccess = onSuccess;
    this.onFailure = onFailure;

    this.handleMessage = this.handleMessage.bind(this);
  }

  open() {
    if (document.querySelector("[data-test-id='payment-modal']")) return;

    const modal = document.createElement("div");
    modal.setAttribute("data-test-id", "payment-modal");
    modal.style = `
      position: fixed;
      top:0; left:0;
      width:100%; height:100%;
      background:rgba(0,0,0,0.6);
      display:flex;
      justify-content:center;
      align-items:center;
      z-index:9999;
    `;

    const iframe = document.createElement("iframe");
    iframe.style = `
      width:400px;
      height:500px;
      border:none;
      border-radius:8px;
      background:white;
    `;

    iframe.src = `http://localhost:8000/checkout.html?order_id=${this.orderId}`;

    modal.appendChild(iframe);
    document.body.appendChild(modal);

    window.addEventListener("message", this.handleMessage);
  }

  handleMessage(event) {
    const { type, data } = event.data || {};

    if (type === "payment_success") {
      this.onSuccess && this.onSuccess(data);
      this.close();
    }

    if (type === "payment_failed") {
      this.onFailure && this.onFailure(data);
      this.close();
    }
  }

  close() {
    const modal = document.querySelector("[data-test-id='payment-modal']");
    if (modal) modal.remove();
    window.removeEventListener("message", this.handleMessage);
  }
}

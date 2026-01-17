import PaymentGateway from "./PaymentGateway";
import "./style.css";

// Attach to global browser window
window.PaymentGateway = PaymentGateway;

// Optional: also support module environments
export default PaymentGateway;

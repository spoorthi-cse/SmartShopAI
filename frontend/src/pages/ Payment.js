import { useNavigate } from "react-router-dom";
import API from "../api";

function Payment() {
  const navigate = useNavigate();

  const placeOrder = async () => {
    const address = localStorage.getItem("address");

    try {
      await API.post("/orders/place", { address });

      navigate("/success");
    } catch (err) {
      alert("Order failed");
    }
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>💳 Payment</h2>

      <button onClick={placeOrder}>
        Cash on Delivery
      </button>
    </div>
  );
}

export default Payment;
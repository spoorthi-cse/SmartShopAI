import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Address() {
  const [address, setAddress] = useState("");
  const navigate = useNavigate();

  const handleNext = () => {
    if (!address) {
      alert("Enter address");
      return;
    }

    localStorage.setItem("address", address);
    navigate("/payment");
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto" }}>
      <h2>📍 Delivery Address</h2>

      <textarea
        placeholder="Enter full address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        style={{ width: "100%", height: "100px" }}
      />

      <button onClick={handleNext}>Continue →</button>
    </div>
  );
}

export default Address;
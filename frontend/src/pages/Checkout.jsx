import { useSelector, useDispatch } from "react-redux";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { clearCart } from "../store";
import { toast } from "react-toastify";

export default function Checkout() {
  const { items, total } = useSelector((s) => s.cart);
  const { auth } = useSelector((s) => s); 
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    address: "",
    line2: "",
    city: "",
    pincode: "",
    phone: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Checkout submit:', { form, items, total });
    if (!items.length) return toast.warn("🛒 Your cart is empty!");

    const pinValid = /^[1-9]\d{5}$/.test(form.pincode);
    const phoneValid = /^[6-9]\d{9}$/.test(form.phone);
    if (!pinValid || !phoneValid)
      return toast.error("❌ Invalid Pincode or Phone number");

    try {
      // map frontend form keys to backend Address model fields
      const payloadAddress = {
        fullName: form.fullName,
        line1: form.address,
        line2: form.line2 || "",
        city: form.city,
        pincode: form.pincode,
        phone: form.phone,
      };

      const payload = { items, total, address: payloadAddress };
      console.log('Checkout: sending payload', payload);

      const res = await api.post(
        "/orders",
        payload,
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      console.log('Checkout: order response', res?.data || res);
      toast.success("🎉 Order placed successfully!");
      dispatch(clearCart());
      // delay navigation slightly so logs are visible
      setTimeout(() => navigate("/dashboard"), 150);
    } catch (err) {
      console.error("Order Error:", err.response?.data || err.message);
      toast.error("❌ Order failed. Please try again later.");
    }
  };

  return (
    <div className="row g-3">
      <div className="col-12 col-lg-6">
        <h5 className="fw-bold mb-2">Shipping Details</h5>
        <form className="vstack gap-2" onSubmit={handleSubmit}>
          {["fullName", "address", "line2", "city", "pincode", "phone"].map((k) => (
            <input
              key={k}
              name={k}
              className="form-control"
              placeholder={k}
              value={form[k]}
              onChange={handleChange}
              required={k !== "line2"}
            />
          ))}
          <button className="btn btn-brown mt-2">Place Order</button>
        </form>
      </div>

      <div className="col-12 col-lg-6">
        <h5 className="fw-bold mb-2">Order Summary</h5>
        <ul className="list-group mb-2">
          {items.map((i) => (
            <li key={i.id} className="list-group-item d-flex justify-content-between">
              <span>{i.title}</span>
              <span>₹{i.price}</span>
            </li>
          ))}
          <li className="list-group-item d-flex justify-content-between">
            <strong>Total</strong> <strong>₹{total}</strong>
          </li>
        </ul>
      </div>
    </div>
  );
}

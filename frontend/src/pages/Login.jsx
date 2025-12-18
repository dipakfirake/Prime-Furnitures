import { useState } from "react";
import api from "../api";
import { useDispatch } from "react-redux";
import { setAuth } from "../store";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

// Authentication component for user login with Redux state management
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", form);
      dispatch(setAuth({ token: res.data.token, user: res.data.user }));

      toast.success("✅ Login successful! Welcome back!", { theme: "colored" }); // ✅ Toast alert
      navigate("/");
    } catch {
      toast.error("❌ Invalid credentials. Please try again.", { theme: "colored" }); // ❌ Toast alert
    }
  };

  return (
    <div className="col-12 col-md-6 mx-auto mt-5">
      <h4 className="fw-bold mb-3 text-center">Login</h4>
      <form onSubmit={handleSubmit} className="vstack gap-3">
        <input
          type="email"
          name="email"
          className="form-control"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          className="form-control"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button type="submit" className="btn btn-primary w-100">
          Login
        </button>
      </form>
    </div>
  );
}

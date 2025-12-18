import { useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

// User registration component with form validation and API integration
export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailValid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email);
    const passValid = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/.test(form.password);

    if (!emailValid || !passValid) {
      toast.warn("⚠️ Invalid email or password format!", { theme: "colored" });
      return;
    }

    try {
      await api.post("/auth/signup", form);
      toast.success("🎉 Signup successful! You can login now.", { theme: "colored" });
      setForm({ name: "", email: "", password: "" });
      setTimeout(() => navigate("/login"), 1500);
    } catch {
      toast.error("❌ Signup failed. Try again later.", { theme: "colored" });
    }
  };

  return (
    <div className="col-12 col-md-6 mx-auto mt-5">
      <h4 className="fw-bold mb-3 text-center">Signup</h4>
      <form onSubmit={handleSubmit} className="vstack gap-3">
        <input
          name="name"
          className="form-control"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          className="form-control"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          className="form-control"
          placeholder="Password (min 6 chars, 1 number)"
          value={form.password}
          onChange={handleChange}
          required
        />
        <button type="submit" className="btn btn-success w-100">
          Signup
        </button>
      </form>
    </div>
  );
}

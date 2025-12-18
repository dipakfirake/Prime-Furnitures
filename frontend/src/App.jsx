import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "./store";
import { toast } from "react-toastify";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Gallery from "./pages/Gallery.jsx";
import Contact from "./pages/Contact.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  const { token, user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
    toast.success("👋 Logged out successfully");
  };

  return (
    <div className="container py-3">
      <nav className="d-flex align-items-center mb-4">
        <div className="d-flex align-items-center gap-3">
          <h3 className="m-0 fw-bold text-brown">Prime Furniture</h3>
          <Link to="/">Home</Link>
          <Link to="/gallery">Gallery</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="ms-auto d-flex align-items-center gap-3">
          {/* Cart: only visible to logged-in non-admin users */}
          {(token && user && user.role !== "admin") && (
            <Link to="/cart" className="cart-link">Cart</Link>
          )}

          {/* Auth buttons */}
          {!token ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          ) : (
            <>
              {/* Dashboard: only visible to logged-in admin */}
              {(token && user?.role === "admin") && (
                <Link to="/dashboard">Dashboard</Link>
              )}
              <button onClick={handleLogout} className={`btn btn-outline-danger btn-sm`}>Logout</button>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </div>
  );
}

import { useSelector, useDispatch } from "react-redux";
import { removeItem } from "../store";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify"; 

export default function Cart() {
  const { items, total } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRemove = (id, title) => {
    dispatch(removeItem(id));
    toast.info(`🗑️ Removed "${title}" from cart`, { theme: "colored" });
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.warn("⚠️ Your cart is empty! Add some products first.", { theme: "colored" });
      return;
    }
    toast.success("✅ Redirecting to checkout...", { theme: "colored" });
    setTimeout(() => navigate("/checkout"), 800);
  };

  return (
    <div>
      <h4 className="fw-bold mb-3">Your Cart</h4>

      {items.length === 0 ? (
        <p>Your cart is empty. Start shopping now!</p>
      ) : (
        <>
          <ul className="list-group mb-3">
            {items.map((i) => (
              <li
                className="list-group-item d-flex justify-content-between align-items-center"
                key={i.id}
              >
                <span>{i.title}</span>
                <span>
                  ₹{i.price}
                  <button
                    className="btn btn-sm btn-link text-danger ms-2"
                    
                    onClick={() => handleRemove(i.id, i.title)} 
                  >
                    Remove
                  </button>
                </span>
              </li>
            ))}
          </ul>

          <div className="d-flex justify-content-between align-items-center">
            <strong>Total: ₹{total}</strong>
            <button className="btn btn-brown" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

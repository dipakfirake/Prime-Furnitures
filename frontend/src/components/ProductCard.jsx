import { toast } from "react-toastify";

export default function ProductCard({ product, onAdd }) {
  const handleAddToCart = () => {
    onAdd(product);
    toast.success(`🛍️ Added ${product.title} to cart`);
  };

  return (
    <div className="card h-100 shadow-sm">
      <img
        src={product.image}
        alt={product.title}
        className="product-img"
      />
      <div className="card-body">
        <h6 className="fw-semibold mb-1">{product.title}</h6>
        <div className="text-muted small mb-2">{product.category}</div>
        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-bold">₹{product.price}</span>
          <button
            className="btn btn-sm btn-brown"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

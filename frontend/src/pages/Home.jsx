import { useEffect, useState } from "react";
import api from "../api";
import ProductCard from "../components/ProductCard.jsx";
import { useDispatch } from "react-redux";
import { addItem } from "../store";

// Product listing page with cart integration
export default function Home() {
  const [products, setProducts] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    api
      .get("/products")
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts([]));
  }, []);

  return (
    <div>
      <div className="mb-3">
        <h4 className="fw-bold">New Arrivals</h4>
        <p className="text-muted">Beautiful, high-quality furniture for your dream home.</p>
      </div>

      <div className="row g-3">
        {products.length === 0 ? (
          <p>No products available at the moment.</p>
        ) : (
          products.map((p) => (
            <div className="col-12 col-sm-6 col-lg-3" key={p.id}>
              <ProductCard product={p} onAdd={(prod) => dispatch(addItem(prod))} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";

// Admin dashboard for managing products and orders
export default function Dashboard() {
  const { user, token } = useSelector((s) => s.auth);
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    stock: "10",
    imageUrl: ""
  });
  
  const [editingProduct, setEditingProduct] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Load orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (!token || user?.role !== "admin") return;
      setLoading(true);
      try {
        const res = await api.get("/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data || []);
      } catch (err) {
        console.error("Failed to load orders", err.response?.data || err.message);
        setError(err.response?.data?.message || err.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, user]);

  // Load products
  useEffect(() => {
    const fetchProducts = async () => {
      if (!token || user?.role !== "admin") return;
      setLoadingProducts(true);
      try {
        const res = await api.get("/products");
        setProducts(res.data || []);
      } catch (err) {
        console.error("Failed to load products", err);
        toast.error("Failed to load products");
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [token, user]);

  const updateStatus = async (id, status) => {
    if (!token) return;
    setUpdatingId(id);
    try {
      const res = await api.put(`/orders/${id}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      // update order in state
      setOrders((prev) => prev.map((o) => (o.id === id ? res.data : o)));
      toast.success(`Order ${id} marked ${status}`);
    } catch (err) {
      console.error('Update order status failed', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!token) return;
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success('Product deleted successfully!');
    } catch (err) {
      console.error('Failed to delete product', err);
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      title: product.title,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      imageUrl: product.image
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!token || !editingProduct) return;

    try {
      // Basic validation
      if (!productForm.title.trim()) {
        toast.error("Product title is required");
        return;
      }
      if (!Number(productForm.price) || Number(productForm.price) <= 0) {
        toast.error("Please enter a valid price");
        return;
      }
      if (!productForm.imageUrl.trim()) {
        toast.error("Please provide an image URL");
        return;
      }

      setSavingProduct(true);

      // Send update request
      const res = await api.put(`/products/${editingProduct.id}`, {
        title: productForm.title.trim(),
        description: productForm.description.trim(),
        price: Number(productForm.price),
        category: productForm.category.trim(),
        stock: Number(productForm.stock),
        image: productForm.imageUrl.trim()
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      // Update UI
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? res.data : p));
      setIsEditModalOpen(false);
      setEditingProduct(null);
      setProductForm({
        title: "",
        description: "",
        price: "",
        category: "",
        stock: "10",
        imageUrl: ""
      });
      toast.success("✨ Product updated successfully!");
    } catch (err) {
      console.error("Failed to update product", err.response?.data || err);
      toast.error(err.response?.data?.message || "Failed to update product");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    try {
      // Basic validation
      if (!productForm.title.trim()) {
        toast.error("Product title is required");
        return;
      }
      if (!Number(productForm.price) || Number(productForm.price) <= 0) {
        toast.error("Please enter a valid price");
        return;
      }
      if (!productForm.imageUrl.trim()) {
        toast.error("Please provide an image URL");
        return;
      }

      setSavingProduct(true);

      // Send request
      const res = await api.post("/products", {
        title: productForm.title.trim(),
        description: productForm.description.trim(),
        price: Number(productForm.price),
        category: productForm.category.trim(),
        stock: Number(productForm.stock),
        image: productForm.imageUrl.trim()
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      // Update UI
      setProducts(prev => [...prev, res.data]);
      setProductForm({
        title: "",
        description: "",
        price: "",
        category: "",
        stock: "10",
        imageUrl: ""
      });
      toast.success("✨ Product added successfully!");
    } catch (err) {
      console.error("Failed to add product", err.response?.data || err);
      if (err.response?.data?.errors) {
        const errorMessages = err.response.data.errors.map(e => e.msg).join(', ');
        toast.error(`Validation failed: ${errorMessages}`);
      } else {
        toast.error(err.response?.data?.message || "Failed to add product");
      }
    } finally {
      setSavingProduct(false);
    }
  };

  if (!token) return <p>Please login to access the admin dashboard.</p>;

  if (user?.role !== "admin")
    return <p>You do not have permission to view the admin dashboard.</p>;

  return (
    <div>
      <h4 className="fw-bold mb-3">Admin Dashboard</h4>
      <p className="text-muted">Welcome back, <strong>{user?.name || "Admin"}</strong> 👋</p>

      {/* Add Product Form */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Add New Product</h5>
          <form onSubmit={handleProductSubmit} className="row g-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Product Title"
                value={productForm.title}
                onChange={e => setProductForm(p => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Category"
                value={productForm.category}
                onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="number"
                className="form-control"
                placeholder="Price"
                value={productForm.price}
                onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                type="number"
                className="form-control"
                placeholder="Stock"
                value={productForm.stock}
                onChange={e => setProductForm(p => ({ ...p, stock: e.target.value }))}
                required
              />
            </div>
            <div className="col-12">
              <textarea
                className="form-control"
                placeholder="Description"
                value={productForm.description}
                onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))}
                required
              />
            </div>
            <div className="col-12">
              <label className="form-label">Product Image URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://example.com/image.jpg"
                value={productForm.imageUrl}
                onChange={e => setProductForm(p => ({ ...p, imageUrl: e.target.value }))}
                required
              />
              <div className="form-text">Enter the URL of the product image</div>
            </div>

            <div className="col-12">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={savingProduct}
              >
                {savingProduct ? "Adding Product..." : "Add Product"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Products List */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">Products</h5>
          {loadingProducts ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p className="text-muted">No products yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <img 
                          src={p.image} 
                          alt={p.title} 
                          style={{ width: "50px", height: "50px", objectFit: "cover" }}
                        />
                      </td>
                      <td>{p.title}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                      <td>{p.stock}</td>
                      <td>
                        <div className="btn-group">
                          <button
                            className="btn btn-sm btn-primary me-2"
                            onClick={() => handleEditProduct(p)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteProduct(p.id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Product Modal */}
      {isEditModalOpen && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Product</h5>
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingProduct(null);
                    setProductForm({
                      title: "",
                      description: "",
                      price: "",
                      category: "",
                      stock: "10",
                      imageUrl: ""
                    });
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <form onSubmit={handleUpdateProduct} className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={productForm.title}
                      onChange={e => setProductForm(p => ({ ...p, title: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="form-control"
                      value={productForm.category}
                      onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Price</label>
                    <input
                      type="number"
                      className="form-control"
                      value={productForm.price}
                      onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Stock</label>
                    <input
                      type="number"
                      className="form-control"
                      value={productForm.stock}
                      onChange={e => setProductForm(p => ({ ...p, stock: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      value={productForm.description}
                      onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))}
                      required
                      rows="3"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Image URL</label>
                    <input
                      type="url"
                      className="form-control"
                      value={productForm.imageUrl}
                      onChange={e => setProductForm(p => ({ ...p, imageUrl: e.target.value }))}
                      required
                    />
                    {productForm.imageUrl && (
                      <img 
                        src={productForm.imageUrl} 
                        alt="Product preview" 
                        className="mt-2"
                        style={{ maxWidth: '100%', height: '150px', objectFit: 'contain' }} 
                      />
                    )}
                  </div>
                  <div className="col-12">
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={savingProduct}
                    >
                      {savingProduct ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Orders Section */}
      <div className="mt-3">
        <h5>Orders</h5>
        {loading && <p>Loading orders...</p>}
        {error && <div className="alert alert-danger">{error}</div>}
        {!loading && !orders.length && <p className="text-muted">No orders yet.</p>}

        {orders.length > 0 && (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Address</th>
                  <th>Items</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.User ? `${o.User.name} (${o.User.email})` : o.userId}</td>
                    <td>₹{o.total}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={o.status}
                        onChange={(e) => updateStatus(o.id, e.target.value)}
                        disabled={updatingId === o.id}
                      >
                        <option value="pending">pending</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                      </select>
                    </td>
                    <td>{o.Address ? `${o.Address.line1}, ${o.Address.city}` : "-"}</td>
                    <td>{(o.OrderItems || o.OrderItems?.length || o.OrderItems === 0) ? (o.OrderItems || o.OrderItems).length : (o.OrderItem ? 1 : 0)}</td>
                    <td>{new Date(o.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
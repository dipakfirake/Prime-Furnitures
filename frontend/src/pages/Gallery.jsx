export default function Gallery() {
  const furnitureItems = [
    {
      id: 1,
      name: "Modern Leather Sofa",
      image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&h=400",
      category: "Living Room"
    },
    {
      id: 2,
      name: "Elegant Dining Table Set",
      image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500&h=400",
      category: "Dining Room"
    },
    {
      id: 3,
      name: "Premium King Size Bed",
      image: "https://images.unsplash.com/photo-1505693314120-0d443867891c?w=500&h=400",
      category: "Bedroom"
    },
    {
      id: 4,
      name: "Minimalist Study Desk",
      image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&h=400",
      category: "Office"
    },
    {
        id: 5,
        name: "Vintage Wooden Bookshelf",
        image: "https://images.pexels.com/photos/4440121/pexels-photo-4440121.jpeg",
        category: "Living Room"
    },
    {
      id: 6,
      name: "Artistic Wall Mirror",
      image: "https://images.unsplash.com/photo-1618220252344-8ec99ec624b1?w=500&h=400",
      category: "Home Decor"
    },
    {
      id: 7,
      name: "Modern Floor Lamp",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&h=400",
      category: "Lighting"
    },
    {
      id: 8,
      name: "Cozy Accent Chair",
      image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500&h=400",
      category: "Living Room"
    }
  ];

  return (
    <div>
      <h4 className="fw-bold mb-3">Our Collection</h4>
      <p className="text-muted">Explore our curated selection of premium furniture and home decor.</p>

      <div className="row g-4">
        {furnitureItems.map((item) => (
          <div className="col-12 col-sm-6 col-lg-3" key={item.id}>
            <div className="card h-100 border-0 shadow-sm">
              <img
                src={item.image}
                alt={item.name}
                className="card-img-top"
                style={{ height: "200px", objectFit: "cover" }}
              />
              <div className="card-body">
                <h6 className="card-title mb-1">{item.name}</h6>
                <p className="card-text small text-muted">{item.category}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Quick Links */}
      <div className="mt-5">
        <h5 className="mb-3">Browse by Category</h5>
        <div className="d-flex flex-wrap gap-2">
          {Array.from(new Set(furnitureItems.map(item => item.category))).map(category => (
            <button 
              key={category}
              className="btn btn-outline-primary btn-sm"
              onClick={() => document.querySelector(`[data-category="${category}"]`)?.scrollIntoView({ behavior: 'smooth' })}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

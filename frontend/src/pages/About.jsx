import { Link } from "react-router-dom";
import dipakImg from "../images/dipak.png";
import prashantImg from "../images/prashant.png";
import pranjaliImg from "../images/pranjali.jpg";

export default function About() {
  return (
    <div className="about-wrap">
      <h2 className="fw-bold mb-3">About Prime Furniture</h2>
      <p className="text-muted">
        <strong>Prime Furniture</strong> offers high-quality, stylish furniture crafted
        with premium materials. We bring comfort, durability, and elegant Indian design
        to every home.
      </p>

      <div className="row g-3">
        
        <div className="col-12 col-lg-6">
          <div className="p-3 rounded-3 border bg-white h-100 shadow-sm">
            <h5 className="fw-semibold mb-2">About Prime Furniture</h5>
            <p>
              We curate premium sofas, tables, chairs, and decor pieces with modern
              aesthetics. Our mission is to make every home look elegant and cozy.
            </p>
          </div>
        </div>

        
        <div className="col-12 col-lg-6">
          <div className="p-3 rounded-3 border bg-white h-100 shadow-sm">
            <h5 className="fw-semibold mb-2">Headquarters</h5>
            <p className="mb-1">📍 Mumbai, Kharghar</p>
            <p className="mb-1">📞 257257257</p>
            <p className="mb-0">📧 primefurniture@gmail.com</p>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 mt-4">
        <Link to="/" className="btn btn-brown">
          Start Shopping
        </Link>
        <Link to="/gallery" className="btn btn-outline-primary">
          View Gallery
        </Link>
      </div>

      <hr className="my-4" />

      <h4 className="fw-bold mb-3">Developers</h4>

      <div className="row g-3">
        <div className="col-12 col-sm-6 col-md-4">
          <div className="card dev-card">
            <img src={dipakImg} alt="Dipak Firake" className="dev-img" />
            <div className="card-body">
              <h6 className="fw-semibold mb-1 dev-role">Full-Stack Developer</h6>
              <div className="dev-name">Dipak Firake</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-4">
          <div className="card dev-card">
            <img src={prashantImg} alt="Prashant Patil" className="dev-img" />
            <div className="card-body">
              <h6 className="fw-semibold mb-1 dev-role">Full-Stack Developer</h6>
              <div className="dev-name">Prashant Patil</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-md-4">
          <div className="card">
            <img src={pranjaliImg} alt="Pranjali Rane" className="dev-img" />
            <div className="card-body">
              <h6 className="fw-semibold mb-1">Full-Stack Developer</h6>
              <div>Pranjali Rane</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

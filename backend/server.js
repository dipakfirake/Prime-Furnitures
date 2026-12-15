import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { pool, query, execute } from './db/index.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import contactRoutes from './routes/contact.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);

app.use(errorHandler);


const seedDemoUsers = async () => {
  const demoAccounts = [
    { name: 'Prashant Patil', email: 'admin@primefurnitures.com', password: 'Admin@123', role: 'admin' },
    { name: 'Sneha Joshi', email: 'sneha.joshi@primefurnitures.com', password: 'User@123', role: 'user' },
    { name: 'Rohan Shinde', email: 'rohan.shinde@primefurnitures.com', password: 'User@123', role: 'user' },
    { name: 'Pooja More', email: 'pooja.more@primefurnitures.com', password: 'User@123', role: 'user' },
    { name: 'Vikram Pawar', email: 'vikram.pawar@primefurnitures.com', password: 'User@123', role: 'user' }
  ];
  for (const acc of demoAccounts) {
    const existing = await query('SELECT id FROM Users WHERE email = ?', [acc.email]);
    if (!existing.length) {
      const hash = await bcrypt.hash(acc.password, 10);
      await execute(
        'INSERT INTO Users (name, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
        [acc.name, acc.email, hash, acc.role]
      );
    }
  }
};

const seedDemoProducts = async () => {
  const rows = await query('SELECT COUNT(*) AS cnt FROM Products');
  if (rows[0]?.cnt > 0) return;

  const sampleProducts = [
    {
      title: 'Modern Leather Sofa',
      description: 'Handcrafted 3-seater genuine leather sofa with solid teakwood frame.',
      price: 34999,
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&h=400',
      category: 'Living Room',
      stock: 10
    },
    {
      title: 'Elegant Dining Table Set',
      description: '6-seater Sheesham wood dining table with cushioned chairs.',
      price: 28500,
      image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500&h=400',
      category: 'Dining Room',
      stock: 8
    },
    {
      title: 'Premium King Size Bed',
      description: 'Solid wood king-size bed with hydraulic storage and headboard.',
      price: 42000,
      image: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=500&h=400',
      category: 'Bedroom',
      stock: 6
    },
    {
      title: 'Minimalist Study Desk',
      description: 'Spacious work-from-home desk with cable management and drawer.',
      price: 12999,
      image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&h=400',
      category: 'Office',
      stock: 15
    },
    {
      title: 'Vintage Wooden Bookshelf',
      description: '5-tier open wooden bookcase for living room or study.',
      price: 14500,
      image: 'https://images.pexels.com/photos/4440121/pexels-photo-4440121.jpeg?auto=compress&cs=tinysrgb&w=600',
      category: 'Living Room',
      stock: 12
    },
    {
      title: 'Cozy Accent Chair',
      description: 'Ergonomic upholstered lounge chair for reading corners.',
      price: 9999,
      image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500&h=400',
      category: 'Living Room',
      stock: 14
    }
  ];

  for (const p of sampleProducts) {
    await execute(
      'INSERT INTO Products (title, description, price, image, category, stock, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [p.title, p.description, p.price, p.image, p.category, p.stock]
    );
  }
};

const seedDemoOrders = async () => {
  const rows = await query('SELECT COUNT(*) AS cnt FROM Orders');
  if (rows[0]?.cnt > 0) return;

  const sampleOrders = [
    {
      email: 'sneha.joshi@primefurnitures.com',
      productTitle: 'Modern Leather Sofa',
      qty: 1,
      status: 'delivered',
      address: { fullName: 'Sneha Joshi', line1: 'Flat 402, Shivaji Nagar', line2: 'FC Road', city: 'Pune', pincode: '411004', phone: '9822011223' }
    },
    {
      email: 'rohan.shinde@primefurnitures.com',
      productTitle: 'Elegant Dining Table Set',
      qty: 1,
      status: 'shipped',
      address: { fullName: 'Rohan Shinde', line1: 'B-12, Hiranandani Gardens', line2: 'Powai', city: 'Mumbai', pincode: '400076', phone: '9819044556' }
    },
    {
      email: 'pooja.more@primefurnitures.com',
      productTitle: 'Minimalist Study Desk',
      qty: 2,
      status: 'pending',
      address: { fullName: 'Pooja More', line1: 'Plot 18, Dharampeth', line2: 'West High Court Rd', city: 'Nagpur', pincode: '440010', phone: '9765077889' }
    }
  ];

  for (const item of sampleOrders) {
    const users = await query('SELECT id FROM Users WHERE email = ?', [item.email]);
    const products = await query('SELECT id, price FROM Products WHERE title = ?', [item.productTitle]);
    if (!users.length || !products.length) continue;

    const userId = users[0].id;
    const product = products[0];
    const total = product.price * item.qty;

    const addrRes = await execute(
      'INSERT INTO Addresses (fullName, line1, line2, city, pincode, phone, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [item.address.fullName, item.address.line1, item.address.line2, item.address.city, item.address.pincode, item.address.phone]
    );
    const orderRes = await execute(
      'INSERT INTO Orders (userId, total, status, addressId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [userId, total, item.status, addrRes.insertId]
    );
    await execute(
      'INSERT INTO OrderItems (orderId, productId, qty, price, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [orderRes.insertId, product.id, item.qty, product.price]
    );
  }
};

(async () => {
  try {
    await pool.query('SELECT 1');
    await seedDemoUsers();
    await seedDemoProducts();
    await seedDemoOrders();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  } catch (err) {
    console.error('DB connection failed:', err);
    process.exit(1);
  }
})();

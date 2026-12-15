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
    { name: 'Sneha Joshi', email: 'sneha.joshi@primefurnitures.com', password: 'User@123', role: 'user' }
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

(async () => {
  try {
    await pool.query('SELECT 1');
    await seedDemoUsers();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  } catch (err) {
    console.error('DB connection failed:', err);
    process.exit(1);
  }
})();

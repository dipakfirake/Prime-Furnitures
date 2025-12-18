import { query, execute } from '../db/index.js';

// Create new product with validation and data processing
export const createProduct = async (req, res) => {
  try {
    // Simple validation 
    const title = req.body.title;
    const price = req.body.price;
    const image = req.body.image;
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ message: 'Title is required' });
    }
    if (price === undefined || price === null || isNaN(Number(price))) {
      return res.status(400).json({ message: 'Valid price is required' });
    }
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ message: 'Image URL is required' });
    }

    const productData = {
      title: title.trim(),
      description: req.body.description || null,
      price: Math.round(Number(price)),
      category: req.body.category || null,
      stock: Number(req.body.stock) || 0,
      image: image
    };

    const result = await execute(
      'INSERT INTO Products (title, description, price, image, category, stock, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [productData.title, productData.description, productData.price, productData.image, productData.category, productData.stock]
    );
    const insertedId = result.insertId;
    const rows = await query('SELECT * FROM Products WHERE id = ?', [insertedId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ errors: [{ msg: err.message || 'Failed to create product' }] });
  }
};

// Retrieve all products sorted by creation date
export const getProducts = async (req, res) => {
  try {
    const products = await query('SELECT * FROM Products ORDER BY createdAt DESC');
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Retrieve a single product by ID
export const getProduct = async (req, res) => {
  try {
    const rows = await query('SELECT * FROM Products WHERE id = ?', [req.params.id]);
    const product = rows && rows[0];
    if (!product) return res.status(404).json({ message: 'Not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update product details by ID
export const updateProduct = async (req, res) => {
  try {
    const rows = await query('SELECT * FROM Products WHERE id = ?', [req.params.id]);
    const product = rows && rows[0];
    if (!product) return res.status(404).json({ message: 'Not found' });
    // build update fields
    const fields = [];
    const params = [];
    for (const key of ['title', 'description', 'price', 'image', 'category', 'stock']) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        params.push(req.body[key]);
      }
    }
    if (fields.length) {
      params.push(req.params.id);
      await execute(`UPDATE Products SET ${fields.join(', ')}, updatedAt = NOW() WHERE id = ?`, params);
    }
    const updated = await query('SELECT * FROM Products WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete product by ID
export const deleteProduct = async (req, res) => {
  try {
    const rows = await query('SELECT id FROM Products WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    await execute('DELETE FROM Products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

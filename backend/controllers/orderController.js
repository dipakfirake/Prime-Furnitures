import { query, execute } from "../db/index.js";

// Create new order with items, shipping address, and calculate total
export const createOrder = async (req, res) => {
  try {
    console.log('CreateOrder: headers:', req.headers);
    console.log('CreateOrder: body:', JSON.stringify(req.body));
    console.log('CreateOrder: user:', req.user?.id || null);
    const { items, total, address } = req.body;
    if (!items?.length)
      return res.status(400).json({ message: "No items found in order" });
    if (!address)
      return res.status(400).json({ message: "Address is required" });

    // Insert address
    const addrResult = await execute(
      "INSERT INTO Addresses (fullName, line1, line2, city, pincode, phone, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [
        address.fullName,
        address.line1,
        address.line2 || null,
        address.city,
        address.pincode,
        address.phone,
      ]
    );
  const addressId = addrResult.insertId;
  console.log('CreateOrder: inserted addressId =', addressId);

    // Insert order
    const orderResult = await execute(
      "INSERT INTO Orders (userId, total, status, addressId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())",
      [req.user.id, total, "pending", addressId]
    );
  const orderId = orderResult.insertId;
  console.log('CreateOrder: inserted orderId =', orderId);

    // Insert items
    for (const i of items) {
      const productId = i.productId || i.id;
      const qty = i.qty || 1;
      const itemRes = await execute(
        "INSERT INTO OrderItems (orderId, productId, qty, price, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())",
        [orderId, productId, qty, i.price]
      );
      console.log('CreateOrder: inserted OrderItem id =', itemRes.insertId, 'for productId =', productId);
    }

    // Fetch saved order with user, address and items
    const orderRows = await query(
      `SELECT o.id, o.total, o.status, o.createdAt, u.id as userId, u.name as userName, u.email as userEmail,
        a.id as addressId, a.fullName, a.line1, a.line2, a.city, a.pincode, a.phone
       FROM Orders o
       JOIN Users u ON o.userId = u.id
       JOIN Addresses a ON o.addressId = a.id
       WHERE o.id = ?`,
      [orderId]
    );
    const itemsRows = await query(
      `SELECT oi.id, oi.qty, oi.price, p.id as productId, p.title, p.description, p.image
       FROM OrderItems oi
       JOIN Products p ON oi.productId = p.id
       WHERE oi.orderId = ?`,
      [orderId]
    );

    const saved = orderRows[0] || null;
    if (saved) {
      saved.OrderItems = itemsRows;
      console.log('CreateOrder: fetched saved order:', saved);
      saved.Address = {
        id: saved.addressId,
        fullName: saved.fullName,
        line1: saved.line1,
        line2: saved.line2,
        city: saved.city,
        pincode: saved.pincode,
        phone: saved.phone,
      };
      saved.User = {
        id: saved.userId,
        name: saved.userName,
        email: saved.userEmail,
      };
      delete saved.addressId;
      delete saved.fullName;
      delete saved.line1;
      delete saved.line2;
      delete saved.city;
      delete saved.pincode;
      delete saved.phone;
      delete saved.userId;
      delete saved.userName;
      delete saved.userEmail;
    }

    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Retrieve all orders for the authenticated user
export const getOrdersForUser = async (req, res) => {
  try {
    const orders = await query(
      "SELECT * FROM Orders WHERE userId = ? ORDER BY createdAt DESC",
      [req.user.id]
    );
    const result = [];
    for (const o of orders) {
      const items = await query(
        `SELECT oi.id, oi.qty, oi.price, p.id as productId, p.title, p.description, p.image
         FROM OrderItems oi JOIN Products p ON oi.productId = p.id WHERE oi.orderId = ?`,
        [o.id]
      );
      const addressRows = await query("SELECT * FROM Addresses WHERE id = ?", [
        o.addressId,
      ]);
      result.push({
        ...o,
        OrderItems: items,
        Address: addressRows[0] || null
      });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin endpoint to retrieve all orders with user details
export const getAllOrders = async (req, res) => {
  try {
    const orders = await query(
      `SELECT o.* , u.id as userId, u.name as userName, u.email as userEmail, a.id as addressId
       FROM Orders o
       JOIN Users u ON o.userId = u.id
       JOIN Addresses a ON o.addressId = a.id
       ORDER BY o.createdAt DESC`
    );
    const result = [];
    for (const o of orders) {
      const items = await query(
        `SELECT oi.id, oi.qty, oi.price, p.id as productId, p.title, p.description, p.image
         FROM OrderItems oi JOIN Products p ON oi.productId = p.id WHERE oi.orderId = ?`,
        [o.id]
      );
      const addr = await query("SELECT * FROM Addresses WHERE id = ?", [
        o.addressId,
      ]);
      result.push({
        ...o,
        OrderItems: items, // Frontend expects OrderItems
        Address: addr[0] || null, // Frontend expects Address with capital A
        User: { id: o.userId, name: o.userName, email: o.userEmail }, // Frontend expects User with capital U
      });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin endpoint to update order status
export const updateOrder = async (req, res) => {
  try {
    const id = req.params.id;
    const rows = await query("SELECT * FROM Orders WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ message: "Not found" });
    await execute(
      "UPDATE Orders SET status = ?, updatedAt = NOW() WHERE id = ?",
      [req.body.status, id]
    );
    const updatedRows = await query(
      `SELECT o.* , u.id as userId, u.name as userName, u.email as userEmail, a.*
       FROM Orders o JOIN Users u ON o.userId = u.id JOIN Addresses a ON o.addressId = a.id WHERE o.id = ?`,
      [id]
    );
    const updated = updatedRows[0];
    const items = await query(
      `SELECT oi.id, oi.qty, oi.price, p.id as productId, p.title, p.description, p.image
       FROM OrderItems oi JOIN Products p ON oi.productId = p.id WHERE oi.orderId = ?`,
      [id]
    );
    if (updated) {
      updated.OrderItems = items;
      updated.User = {
        id: updated.userId,
        name: updated.userName,
        email: updated.userEmail,
      };
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

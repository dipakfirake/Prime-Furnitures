import { query, execute } from "../db/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Handle user registration with email validation and password hashing
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Simple validation 
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res
        .status(400)
        .json({
          message: "Name is required and must be at least 2 characters",
        });
    }
    if (
      !email ||
      typeof email !== "string" ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    ) {
      return res.status(400).json({ message: "Valid email is required" });
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }



    // check existing
    const existing = await query("SELECT id FROM Users WHERE email = ?", [
      email,
    ]);
    if (existing.length)
      return res.status(400).json({ message: "User already exists" });
    const hash = await bcrypt.hash(password, 10);
    const result = await execute(
      "INSERT INTO Users (name, email, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())",
      [name.trim(), email.trim(), hash, "user"]
    );
    const userId = result.insertId;
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: email.trim(),
        role: "user",
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};





// Authenticate user login and generate JWT token
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;





    // Simple validation
    if (
      !email ||
      typeof email !== "string" ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    ) {
      return res.status(400).json({ message: "Valid email is required" });
    }
    if (!password || typeof password !== "string") {
      return res.status(400).json({ message: "Password is required" });
    }
    const rows = await query(
      "SELECT id, name, email, password, role FROM Users WHERE email = ?",
      [email]
    );
    const user = rows && rows[0];
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

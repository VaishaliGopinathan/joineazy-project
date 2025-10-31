const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const config = require("../config");

const router = express.Router();

// ✅ REGISTER route
router.post("/register", async (req, res) => {
  const pool = req.app.locals.pool;
  const { name, email, password, role, student_id } = req.body;

  // Basic validation
  if (!email || !password || !role) {
    return res.status(400).json({ error: "Email, password, and role are required." });
  }

  try {
    // Check if email already exists
    const existingUser = await pool.query("SELECT email FROM users WHERE email=$1", [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: "Email already exists" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);
    const id = uuidv4();

    // Insert user into database
    const insertQuery = `
      INSERT INTO users (id, name, email, password, role, student_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email, role, student_id
    `;
    const { rows } = await pool.query(insertQuery, [id, name || null, email, hashed, role, student_id || null]);
    const user = rows[0];

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: "8h" }
    );

    res.status(201).json({ message: "Registered successfully", token, user });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ LOGIN route
router.post("/login", async (req, res) => {
  const pool = req.app.locals.pool;
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const q = "SELECT * FROM users WHERE email=$1";
    const { rows } = await pool.query(q, [email]);
    if (rows.length === 0) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        student_id: user.student_id
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
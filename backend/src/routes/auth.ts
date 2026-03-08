import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { getDb, saveDatabase } from "../db/index.js";
import {
  generateToken,
  AuthRequest,
  authenticate,
} from "../middleware/auth.js";

const router = Router();

// Register
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ error: "Email, password, and name are required" });
    }

    const db = getDb();

    // Check if user exists
    const existingUser = db.exec(
      `SELECT id FROM users WHERE email = '${email}'`,
    );
    if (existingUser.length > 0 && existingUser[0].values.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    db.run(`INSERT INTO users (email, password, name) VALUES (?, ?, ?)`, [
      email,
      hashedPassword,
      name,
    ]);
    saveDatabase();

    // Get user ID
    const result = db.exec(`SELECT last_insert_rowid() as id`);
    const userId = result[0].values[0][0] as number;

    // Generate token
    const token = generateToken(userId);

    res.status(201).json({
      token,
      user: { id: userId, email, name },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Failed to register" });
  }
});

// Login
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const db = getDb();

    // Find user
    const result = db.exec(
      `SELECT id, email, password, name FROM users WHERE email = '${email}'`,
    );
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const [id, emailDb, passwordDb, name] = result[0].values[0] as [
      number,
      string,
      string,
      string,
    ];

    // Verify password
    const isValid = await bcrypt.compare(password, passwordDb);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Generate token
    const token = generateToken(id);

    res.json({
      token,
      user: { id, email: emailDb, name },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Failed to login" });
  }
});

// Get current user
router.get("/me", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const result = db.exec(
      `SELECT id, email, name, created_at FROM users WHERE id = ${req.userId}`,
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const [id, email, name, createdAt] = result[0].values[0];
    res.json({ id, email, name, createdAt });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
});

export default router;

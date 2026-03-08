"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const index_js_1 = require("../db/index.js");
const auth_js_1 = require("../middleware/auth.js");
const router = (0, express_1.Router)();
// Register
router.post("/register", async (req, res) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password || !name) {
            return res
                .status(400)
                .json({ error: "Email, password, and name are required" });
        }
        const db = (0, index_js_1.getDb)();
        // Check if user exists
        const existingUser = db.exec(`SELECT id FROM users WHERE email = '${email}'`);
        if (existingUser.length > 0 && existingUser[0].values.length > 0) {
            return res.status(400).json({ error: "Email already registered" });
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        // Insert user
        db.run(`INSERT INTO users (email, password, name) VALUES (?, ?, ?)`, [
            email,
            hashedPassword,
            name,
        ]);
        (0, index_js_1.saveDatabase)();
        // Get user ID
        const result = db.exec(`SELECT last_insert_rowid() as id`);
        const userId = result[0].values[0][0];
        // Generate token
        const token = (0, auth_js_1.generateToken)(userId);
        res.status(201).json({
            token,
            user: { id: userId, email, name },
        });
    }
    catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ error: "Failed to register" });
    }
});
// Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }
        const db = (0, index_js_1.getDb)();
        // Find user
        const result = db.exec(`SELECT id, email, password, name FROM users WHERE email = '${email}'`);
        if (result.length === 0 || result[0].values.length === 0) {
            return res.status(401).json({ error: "Invalid email or password" });
        }
        const [id, emailDb, passwordDb, name] = result[0].values[0];
        // Verify password
        const isValid = await bcryptjs_1.default.compare(password, passwordDb);
        if (!isValid) {
            return res.status(401).json({ error: "Invalid email or password" });
        }
        // Generate token
        const token = (0, auth_js_1.generateToken)(id);
        res.json({
            token,
            user: { id, email: emailDb, name },
        });
    }
    catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Failed to login" });
    }
});
// Get current user
router.get("/me", auth_js_1.authenticate, (req, res) => {
    try {
        const db = (0, index_js_1.getDb)();
        const result = db.exec(`SELECT id, email, name, created_at FROM users WHERE id = ${req.userId}`);
        if (result.length === 0 || result[0].values.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        const [id, email, name, createdAt] = result[0].values[0];
        res.json({ id, email, name, createdAt });
    }
    catch (error) {
        console.error("Get user error:", error);
        res.status(500).json({ error: "Failed to get user" });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map
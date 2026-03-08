"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_js_1 = require("../db/index.js");
const auth_js_1 = require("../middleware/auth.js");
const router = (0, express_1.Router)();
// Get all budgets
router.get("/", auth_js_1.authenticate, (req, res) => {
    try {
        const db = (0, index_js_1.getDb)();
        const result = db.exec(`SELECT * FROM budgets WHERE user_id = ${req.userId}`);
        if (result.length === 0) {
            return res.json({ budgets: [] });
        }
        const columns = result[0].columns;
        const budgets = result[0].values.map((row) => {
            const budget = {};
            columns.forEach((col, i) => {
                budget[col] = row[i];
            });
            return budget;
        });
        res.json({ budgets });
    }
    catch (error) {
        console.error("Get budgets error:", error);
        res.status(500).json({ error: "Failed to get budgets" });
    }
});
// Create or update budget
router.post("/", auth_js_1.authenticate, (req, res) => {
    try {
        const { category, amount, period } = req.body;
        if (!amount) {
            return res.status(400).json({ error: "Amount is required" });
        }
        const db = (0, index_js_1.getDb)();
        // Check if budget exists for this category
        const existingResult = db.exec(`SELECT id FROM budgets WHERE user_id = ${req.userId} AND category = '${category || "all"}'`);
        if (existingResult.length > 0 && existingResult[0].values.length > 0) {
            // Update existing
            db.run(`UPDATE budgets SET amount = ?, period = ? WHERE user_id = ? AND category = ?`, [amount, period || "monthly", req.userId, category || "all"]);
            (0, index_js_1.saveDatabase)();
            return res.json({ message: "Budget updated successfully" });
        }
        // Create new
        db.run(`INSERT INTO budgets (user_id, category, amount, period) VALUES (?, ?, ?, ?)`, [req.userId, category || "all", amount, period || "monthly"]);
        (0, index_js_1.saveDatabase)();
        res.status(201).json({ message: "Budget created successfully" });
    }
    catch (error) {
        console.error("Create budget error:", error);
        res.status(500).json({ error: "Failed to create budget" });
    }
});
// Update budget
router.put("/:id", auth_js_1.authenticate, (req, res) => {
    try {
        const { amount, period } = req.body;
        const db = (0, index_js_1.getDb)();
        // Check if budget exists and belongs to user
        const checkResult = db.exec(`SELECT id FROM budgets WHERE id = ${req.params.id} AND user_id = ${req.userId}`);
        if (checkResult.length === 0 || checkResult[0].values.length === 0) {
            return res.status(404).json({ error: "Budget not found" });
        }
        const updates = [];
        const values = [];
        if (amount !== undefined) {
            updates.push("amount = ?");
            values.push(amount);
        }
        if (period !== undefined) {
            updates.push("period = ?");
            values.push(period);
        }
        if (updates.length === 0) {
            return res.status(400).json({ error: "No fields to update" });
        }
        values.push(req.params.id);
        db.run(`UPDATE budgets SET ${updates.join(", ")} WHERE id = ?`, values);
        (0, index_js_1.saveDatabase)();
        res.json({ message: "Budget updated successfully" });
    }
    catch (error) {
        console.error("Update budget error:", error);
        res.status(500).json({ error: "Failed to update budget" });
    }
});
// Delete budget
router.delete("/:id", auth_js_1.authenticate, (req, res) => {
    try {
        const db = (0, index_js_1.getDb)();
        // Check if budget exists and belongs to user
        const checkResult = db.exec(`SELECT id FROM budgets WHERE id = ${req.params.id} AND user_id = ${req.userId}`);
        if (checkResult.length === 0 || checkResult[0].values.length === 0) {
            return res.status(404).json({ error: "Budget not found" });
        }
        db.run(`DELETE FROM budgets WHERE id = ?`, [req.params.id]);
        (0, index_js_1.saveDatabase)();
        res.json({ message: "Budget deleted successfully" });
    }
    catch (error) {
        console.error("Delete budget error:", error);
        res.status(500).json({ error: "Failed to delete budget" });
    }
});
exports.default = router;
//# sourceMappingURL=budgets.js.map
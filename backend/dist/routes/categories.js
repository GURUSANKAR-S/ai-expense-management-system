"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Pre-defined categories
const categories = [
    { id: "food", name: "Food & Dining", icon: "🍔", color: "#FF6B6B" },
    { id: "transport", name: "Transportation", icon: "🚗", color: "#4ECDC4" },
    { id: "shopping", name: "Shopping", icon: "🛍️", color: "#45B7D1" },
    { id: "entertainment", name: "Entertainment", icon: "🎬", color: "#96CEB4" },
    { id: "bills", name: "Bills & Utilities", icon: "💡", color: "#FFEAA7" },
    { id: "healthcare", name: "Healthcare", icon: "🏥", color: "#DDA0DD" },
    { id: "travel", name: "Travel", icon: "✈️", color: "#98D8C8" },
    { id: "education", name: "Education", icon: "📚", color: "#F7DC6F" },
    { id: "personal", name: "Personal Care", icon: "💅", color: "#BB8FCE" },
    { id: "other", name: "Other", icon: "📦", color: "#85C1E9" },
];
// Get all categories
router.get("/", (req, res) => {
    res.json(categories);
});
exports.default = router;
//# sourceMappingURL=categories.js.map
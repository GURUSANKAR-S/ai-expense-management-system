"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const index_js_1 = require("./db/index.js");
const auth_js_1 = __importDefault(require("./routes/auth.js"));
const expenses_js_1 = __importDefault(require("./routes/expenses.js"));
const categories_js_1 = __importDefault(require("./routes/categories.js"));
const budgets_js_1 = __importDefault(require("./routes/budgets.js"));
const analytics_js_1 = __importDefault(require("./routes/analytics.js"));
const chat_js_1 = __importDefault(require("./routes/chat.js"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
});
// Routes
app.use("/api/auth", auth_js_1.default);
app.use("/api/expenses", expenses_js_1.default);
app.use("/api/categories", categories_js_1.default);
app.use("/api/budgets", budgets_js_1.default);
app.use("/api/analytics", analytics_js_1.default);
app.use("/api/chat", chat_js_1.default);
// Health check
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error("Error:", err);
    res.status(500).json({ error: "Internal server error" });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});
// Start server
const startServer = async () => {
    try {
        // Initialize database
        await (0, index_js_1.initDatabase)();
        console.log("Database initialized");
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=index.js.map
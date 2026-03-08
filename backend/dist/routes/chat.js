"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const openai_1 = __importDefault(require("openai"));
const index_js_1 = require("../db/index.js");
const auth_js_1 = require("../middleware/auth.js");
const router = (0, express_1.Router)();
const toNumber = (value) => {
    if (typeof value === "number")
        return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
};
// Initialize OpenAI
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY || "",
});
// Category keyword mappings for auto-categorization
const categoryKeywords = {
    food: [
        "food",
        "grocery",
        "groceries",
        "restaurant",
        "coffee",
        "cafe",
        "lunch",
        "dinner",
        "breakfast",
        "pizza",
        "burger",
        "sushi",
        "mcdonald",
        "starbucks",
        "whole foods",
        "eat",
        "meal",
    ],
    transport: [
        "uber",
        "lyft",
        "taxi",
        "gas",
        "fuel",
        "petrol",
        "parking",
        "bus",
        "train",
        "metro",
        "subway",
        "car",
        "vehicle",
        "transport",
        "travel",
    ],
    shopping: [
        "amazon",
        "walmart",
        "target",
        "shop",
        "shopping",
        "store",
        "mall",
        "clothes",
        "clothing",
        "shoes",
        "electronics",
    ],
    entertainment: [
        "movie",
        "netflix",
        "spotify",
        "hulu",
        "disney",
        "game",
        "gaming",
        "concert",
        "ticket",
        "show",
        "entertainment",
    ],
    bills: [
        "bill",
        "utility",
        "utilities",
        "electric",
        "electricity",
        "water",
        "internet",
        "phone",
        "rent",
        "mortgage",
    ],
    healthcare: [
        "doctor",
        "hospital",
        "pharmacy",
        "medicine",
        "health",
        "medical",
        "dentist",
        "prescription",
        "healthcare",
    ],
    travel: [
        "flight",
        "hotel",
        "airbnb",
        "vacation",
        "trip",
        "travel",
        "airline",
        "booking",
    ],
    education: [
        "book",
        "course",
        "education",
        "school",
        "college",
        "university",
        "tuition",
        "learning",
    ],
    personal: ["salon", "spa", "gym", "fitness", "haircut", "personal", "care"],
};
// Auto-categorize based on keywords
const categorizeExpense = (description, merchant) => {
    const text = `${description || ""} ${merchant || ""}`.toLowerCase();
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                return category;
            }
        }
    }
    return "other";
};
// Parse date from natural language
const parseDate = (dateStr) => {
    const today = new Date();
    const lowerDateStr = dateStr.toLowerCase();
    if (lowerDateStr.includes("today")) {
        return today.toISOString().split("T")[0];
    }
    if (lowerDateStr.includes("yesterday")) {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return yesterday.toISOString().split("T")[0];
    }
    if (lowerDateStr.includes("last week")) {
        const lastWeek = new Date(today);
        lastWeek.setDate(lastWeek.getDate() - 7);
        return lastWeek.toISOString().split("T")[0];
    }
    if (lowerDateStr.includes("last month")) {
        const lastMonth = new Date(today);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        return lastMonth.toISOString().split("T")[0];
    }
    // Try to parse as actual date
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
        return parsed.toISOString().split("T")[0];
    }
    return today.toISOString().split("T")[0];
};
// Extract amount from text
const extractAmount = (text) => {
    // Match patterns like $45, 45 dollars, 45.50, etc.
    const patterns = [
        /\$?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/,
        /(\d+(?:\.\d{2})?)\s*(?:dollars?|bucks?)/i,
    ];
    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            const amount = parseFloat(match[1].replace(",", ""));
            if (!isNaN(amount) && amount > 0) {
                return amount;
            }
        }
    }
    return null;
};
// Tool definitions for OpenAI function calling
const tools = [
    {
        type: "function",
        function: {
            name: "create_expense",
            description: "Create a new expense record. Use this when the user wants to add an expense.",
            parameters: {
                type: "object",
                properties: {
                    amount: {
                        type: "number",
                        description: "The amount of the expense",
                    },
                    category: {
                        type: "string",
                        description: "The category of the expense (food, transport, shopping, entertainment, bills, healthcare, travel, education, personal, other)",
                    },
                    description: {
                        type: "string",
                        description: "Description of the expense",
                    },
                    merchant: {
                        type: "string",
                        description: "The merchant or store name",
                    },
                    date: {
                        type: "string",
                        description: "The date of the expense in YYYY-MM-DD format (e.g., 2024-01-15)",
                    },
                    payment_method: {
                        type: "string",
                        description: "The payment method used (cash, credit, debit, card, etc.)",
                    },
                },
                required: ["amount", "category", "date"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "get_expenses",
            description: "Query and retrieve expenses with various filters. Use this to answer questions about spending.",
            parameters: {
                type: "object",
                properties: {
                    category: {
                        type: "string",
                        description: "Filter by category",
                    },
                    startDate: {
                        type: "string",
                        description: "Start date in YYYY-MM-DD format",
                    },
                    endDate: {
                        type: "string",
                        description: "End date in YYYY-MM-DD format",
                    },
                    limit: {
                        type: "number",
                        description: "Number of results to return (default 20)",
                    },
                    sortBy: {
                        type: "string",
                        description: "Sort by (date, amount)",
                    },
                    sortOrder: {
                        type: "string",
                        description: "Sort order (ASC, DESC)",
                    },
                    search: {
                        type: "string",
                        description: "Search in description or merchant",
                    },
                },
            },
        },
    },
    {
        type: "function",
        function: {
            name: "update_expense",
            description: "Update an existing expense. Use this when the user wants to modify an expense.",
            parameters: {
                type: "object",
                properties: {
                    id: {
                        type: "number",
                        description: "The ID of the expense to update (use the most recent one if not specified)",
                    },
                    amount: {
                        type: "number",
                        description: "New amount",
                    },
                    category: {
                        type: "string",
                        description: "New category",
                    },
                    description: {
                        type: "string",
                        description: "New description",
                    },
                    merchant: {
                        type: "string",
                        description: "New merchant",
                    },
                    date: {
                        type: "string",
                        description: "New date in YYYY-MM-DD format",
                    },
                    payment_method: {
                        type: "string",
                        description: "New payment method",
                    },
                },
                required: ["id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "delete_expense",
            description: "Delete an expense. Use this when the user wants to remove an expense.",
            parameters: {
                type: "object",
                properties: {
                    id: {
                        type: "number",
                        description: "The ID of the expense to delete (use the most recent one if not specified)",
                    },
                    category: {
                        type: "string",
                        description: "Delete all expenses matching this category (requires confirmation)",
                    },
                    confirm: {
                        type: "boolean",
                        description: "Confirm deletion when using category filter",
                    },
                },
            },
        },
    },
    {
        type: "function",
        function: {
            name: "get_analytics",
            description: "Get spending analytics and insights. Use this for analysis questions.",
            parameters: {
                type: "object",
                properties: {
                    type: {
                        type: "string",
                        description: "Type of analytics (summary, by-category, by-month, trends, recent, budget-status)",
                    },
                    startDate: {
                        type: "string",
                        description: "Start date for analysis",
                    },
                    endDate: {
                        type: "string",
                        description: "End date for analysis",
                    },
                    months: {
                        type: "number",
                        description: "Number of months for trends",
                    },
                },
                required: ["type"],
            },
        },
    },
];
// Execute tool function
const executeTool = async (toolName, args, userId) => {
    const db = (0, index_js_1.getDb)();
    switch (toolName) {
        case "create_expense": {
            const { amount, category, description, merchant, date, payment_method } = args;
            db.run(`INSERT INTO expenses (user_id, amount, category, description, merchant, date, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
                userId,
                amount,
                category,
                description || null,
                merchant || null,
                date,
                payment_method || null,
            ]);
            (0, index_js_1.saveDatabase)();
            const result = db.exec(`SELECT last_insert_rowid() as id`);
            return {
                success: true,
                id: result[0].values[0][0],
                message: `Added $${amount} expense for ${category}`,
            };
        }
        case "get_expenses": {
            let query = `SELECT * FROM expenses WHERE user_id = ${userId}`;
            if (args.category)
                query += ` AND category = '${args.category}'`;
            if (args.startDate)
                query += ` AND date >= '${args.startDate}'`;
            if (args.endDate)
                query += ` AND date <= '${args.endDate}'`;
            if (args.search)
                query += ` AND (description LIKE '%${args.search}%' OR merchant LIKE '%${args.search}%')`;
            const sortBy = args.sortBy || "date";
            const sortOrder = args.sortOrder || "DESC";
            query += ` ORDER BY ${sortBy} ${sortOrder}`;
            if (args.limit)
                query += ` LIMIT ${args.limit}`;
            const result = db.exec(query);
            if (result.length === 0)
                return { expenses: [] };
            const columns = result[0].columns;
            const expenses = result[0].values.map((row) => {
                const expense = {};
                columns.forEach((col, i) => {
                    expense[col] = row[i];
                });
                return expense;
            });
            return { expenses };
        }
        case "update_expense": {
            const { id, ...updates } = args;
            const updateFields = Object.entries(updates)
                .filter(([_, v]) => v !== undefined)
                .map(([k, v]) => `${k} = '${v}'`)
                .join(", ");
            if (updateFields) {
                db.run(`UPDATE expenses SET ${updateFields} WHERE id = ?`, [id]);
                (0, index_js_1.saveDatabase)();
            }
            return { success: true, message: "Expense updated successfully" };
        }
        case "delete_expense": {
            if (args.category && args.confirm) {
                db.run(`DELETE FROM expenses WHERE user_id = ${userId} AND category = '${args.category}'`);
                (0, index_js_1.saveDatabase)();
                return {
                    success: true,
                    message: `Deleted all ${args.category} expenses`,
                };
            }
            else if (args.id) {
                db.run(`DELETE FROM expenses WHERE id = ?`, [args.id]);
                (0, index_js_1.saveDatabase)();
                return { success: true, message: "Expense deleted successfully" };
            }
            return {
                success: false,
                message: "Please provide expense ID or confirm category deletion",
            };
        }
        case "get_analytics": {
            const { type, startDate, endDate, months } = args;
            if (type === "summary") {
                const now = new Date();
                const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
                    .toISOString()
                    .split("T")[0];
                const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                    .toISOString()
                    .split("T")[0];
                const result = db.exec(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND date >= '${currentMonthStart}' AND date <= '${currentMonthEnd}'`);
                return { total: result[0]?.values[0]?.[0] || 0 };
            }
            if (type === "by-category") {
                let query = `SELECT category, SUM(amount) as total FROM expenses WHERE user_id = ${userId}`;
                if (startDate)
                    query += ` AND date >= '${startDate}'`;
                if (endDate)
                    query += ` AND date <= '${endDate}'`;
                query += ` GROUP BY category ORDER BY total DESC`;
                const result = db.exec(query);
                if (result.length === 0)
                    return { categories: [] };
                return {
                    categories: result[0].values.map((row) => ({
                        category: row[0],
                        total: row[1],
                    })),
                };
            }
            if (type === "budget-status") {
                const now = new Date();
                const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
                    .toISOString()
                    .split("T")[0];
                const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                    .toISOString()
                    .split("T")[0];
                const budgetsResult = db.exec(`SELECT * FROM budgets WHERE user_id = ${userId}`);
                if (budgetsResult.length === 0)
                    return { budgets: [] };
                const budgetStatuses = budgetsResult[0].values.map((row) => {
                    const budget = {
                        id: row[0],
                        user_id: row[1],
                        category: row[2],
                        amount: row[3],
                        period: row[4],
                    };
                    const spentResult = db.exec(`SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND date >= '${currentMonthStart}' AND date <= '${currentMonthEnd}'${budget.category && budget.category !== "all" ? ` AND category = '${budget.category}'` : ""}`);
                    const spent = toNumber(spentResult[0]?.values[0]?.[0]);
                    const budgetAmount = toNumber(budget.amount);
                    return {
                        ...budget,
                        spent,
                        percentage: budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0,
                    };
                });
                return { budgets: budgetStatuses };
            }
            return { message: "Analytics type not supported" };
        }
        default:
            return { error: "Unknown tool" };
    }
};
// Chat endpoint
router.post("/message", auth_js_1.authenticate, async (req, res) => {
    try {
        const { message, context } = req.body;
        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }
        const userId = req.userId;
        // Build conversation messages
        const messages = [
            {
                role: "system",
                content: `You are an intelligent expense tracker assistant. You help users manage their finances through natural conversation.

Your capabilities:
1. ADD EXPENSES: When user says things like "I spent $45 on groceries" or "add coffee $5", extract the amount, category, date, and merchant. If category is not specified, auto-categorize based on keywords.
2. QUERY EXPENSES: When user asks about spending (e.g., "how much did I spend on food this month?"), use get_expenses to fetch the data.
3. UPDATE EXPENSES: When user wants to modify an expense (e.g., "change that to $50"), update the most recent expense.
4. DELETE EXPENSES: When user wants to remove an expense (e.g., "delete my last expense"), delete it.
5. ANALYZE: When user asks for insights or comparisons, use get_analytics.

For dates:
- "today" = current date
- "yesterday" = yesterday's date
- "last week" = 7 days ago
- "last month" = first day of previous month
- Dates should be in YYYY-MM-DD format

For categories, use: food, transport, shopping, entertainment, bills, healthcare, travel, education, personal, other

Always confirm actions clearly and provide helpful responses.`,
            },
        ];
        // Add conversation context if available
        if (context?.lastExpenseId) {
            messages.push({
                role: "system",
                content: `Context: The last expense mentioned has ID ${context.lastExpenseId}. You can reference it for updates or deletions.`,
            });
        }
        // Add user message
        messages.push({ role: "user", content: message });
        // Make API call with tools
        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages,
            tools,
            tool_choice: "auto",
        });
        const responseMessage = response.choices[0]?.message;
        const toolCalls = responseMessage?.tool_calls;
        if (toolCalls && toolCalls.length > 0) {
            // Execute each tool call
            const toolResults = [];
            for (const toolCall of toolCalls) {
                const toolName = toolCall.function.name;
                const args = JSON.parse(toolCall.function.arguments);
                const result = await executeTool(toolName, args, userId);
                toolResults.push({
                    tool_call_id: toolCall.id,
                    role: "tool",
                    content: JSON.stringify(result),
                });
            }
            // Add tool results to messages
            messages.push(responseMessage);
            messages.push(...toolResults);
            // Get final response from AI
            const finalResponse = await openai.chat.completions.create({
                model: "gpt-4o",
                messages,
            });
            const finalMessage = finalResponse.choices[0]?.message?.content || "";
            // Extract expense ID from results for context
            let lastExpenseId = context?.lastExpenseId;
            for (const result of toolResults) {
                try {
                    const parsed = JSON.parse(result.content);
                    if (parsed.id) {
                        lastExpenseId = parsed.id;
                    }
                }
                catch { }
            }
            res.json({
                message: finalMessage,
                context: { lastExpenseId },
            });
        }
        else {
            // No tool call, just return the message
            res.json({
                message: responseMessage?.content || "I'm not sure how to help with that.",
                context: context,
            });
        }
    }
    catch (error) {
        console.error("Chat error:", error);
        res.status(500).json({ error: "Failed to process message" });
    }
});
// Parse and create expense from natural language (helper endpoint)
router.post("/parse-expense", auth_js_1.authenticate, (req, res) => {
    try {
        const { text, date } = req.body;
        if (!text) {
            return res.status(400).json({ error: "Text is required" });
        }
        const amount = extractAmount(text);
        if (!amount) {
            return res.status(400).json({ error: "Could not extract amount" });
        }
        const category = categorizeExpense(text);
        const parsedDate = date ? parseDate(date) : parseDate("today");
        // Try to extract merchant from text
        const merchantMatch = text.match(/(?:at|from|to)\s+([A-Za-z\s]+?)(?:\s|,|$)/i);
        const merchant = merchantMatch ? merchantMatch[1].trim() : undefined;
        res.json({
            amount,
            category,
            date: parsedDate,
            merchant,
            description: text,
        });
    }
    catch (error) {
        console.error("Parse expense error:", error);
        res.status(500).json({ error: "Failed to parse expense" });
    }
});
exports.default = router;
//# sourceMappingURL=chat.js.map
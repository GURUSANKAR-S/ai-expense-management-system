"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeDatabase = exports.getDb = exports.saveDatabase = exports.initDatabase = void 0;
const sql_js_1 = __importDefault(require("sql.js"));
const fs_1 = __importDefault(require("fs"));
let db = null;
const dbPath = process.env.DATABASE_URL || "./expense_tracker.db";
const initDatabase = async () => {
    const SQL = await (0, sql_js_1.default)();
    // Try to load existing database
    if (fs_1.default.existsSync(dbPath)) {
        const fileBuffer = fs_1.default.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
    }
    else {
        db = new SQL.Database();
    }
    // Create tables
    db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    db.run(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      merchant TEXT,
      date TEXT NOT NULL,
      payment_method TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
    db.run(`
    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category TEXT,
      amount REAL NOT NULL,
      period TEXT DEFAULT 'monthly',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
    // Create indexes
    db.run(`CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id)`);
    // Save to file
    (0, exports.saveDatabase)();
    return db;
};
exports.initDatabase = initDatabase;
const saveDatabase = () => {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs_1.default.writeFileSync(dbPath, buffer);
    }
};
exports.saveDatabase = saveDatabase;
const getDb = () => {
    if (!db) {
        throw new Error("Database not initialized. Call initDatabase() first.");
    }
    return db;
};
exports.getDb = getDb;
const closeDatabase = () => {
    if (db) {
        (0, exports.saveDatabase)();
        db.close();
        db = null;
    }
};
exports.closeDatabase = closeDatabase;
//# sourceMappingURL=index.js.map
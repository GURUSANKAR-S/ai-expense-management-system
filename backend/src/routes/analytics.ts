import { Router, Request, Response } from "express";
import { getDb } from "../db/index.js";
import { AuthRequest, authenticate } from "../middleware/auth.js";

const router = Router();
type SqlCell = string | number | null | Uint8Array;
type SqlRow = SqlCell[];

const toNumber = (value: SqlCell | undefined): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

// Get spending summary
router.get("/summary", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const userId = req.userId;

    // Get current month's start and end
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    // Get last month's start and end
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      .toISOString()
      .split("T")[0];
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      .toISOString()
      .split("T")[0];

    // Current month total
    const currentMonthResult = db.exec(
      `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND date >= '${currentMonthStart}' AND date <= '${currentMonthEnd}'`,
    );
    const currentMonthTotal = toNumber(currentMonthResult[0]?.values[0]?.[0]);

    // Last month total
    const lastMonthResult = db.exec(
      `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND date >= '${lastMonthStart}' AND date <= '${lastMonthEnd}'`,
    );
    const lastMonthTotal = toNumber(lastMonthResult[0]?.values[0]?.[0]);

    // Total all time
    const totalResult = db.exec(
      `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId}`,
    );
    const totalAllTime = toNumber(totalResult[0]?.values[0]?.[0]);

    // Expense count
    const countResult = db.exec(
      `SELECT COUNT(*) as count FROM expenses WHERE user_id = ${userId}`,
    );
    const expenseCount = toNumber(countResult[0]?.values[0]?.[0]);

    // Calculate percentage change
    const percentChange =
      lastMonthTotal > 0
        ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
        : 0;

    res.json({
      currentMonth: currentMonthTotal,
      lastMonth: lastMonthTotal,
      totalAllTime,
      expenseCount,
      percentChange: Math.round(percentChange * 10) / 10,
    });
  } catch (error) {
    console.error("Get summary error:", error);
    res.status(500).json({ error: "Failed to get summary" });
  }
});

// Get spending by category
router.get("/by-category", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const { startDate, endDate } = req.query;

    let query = `SELECT category, SUM(amount) as total FROM expenses WHERE user_id = ${req.userId}`;
    const params: string[] = [];

    if (startDate) {
      query += ` AND date >= ?`;
      params.push(startDate as string);
    }
    if (endDate) {
      query += ` AND date <= ?`;
      params.push(endDate as string);
    }

    query += ` GROUP BY category ORDER BY total DESC`;

    const result = db.exec(query);

    if (result.length === 0) {
      return res.json({ categories: [] });
    }

    const categories = result[0].values.map((row: SqlRow) => ({
      category: row[0],
      total: toNumber(row[1]),
    }));

    res.json({ categories });
  } catch (error) {
    console.error("Get by category error:", error);
    res.status(500).json({ error: "Failed to get category data" });
  }
});

// Get spending by month
router.get("/by-month", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const { months = "6" } = req.query;

    const query = `
      SELECT strftime('%Y-%m', date) as month, SUM(amount) as total 
      FROM expenses 
      WHERE user_id = ${req.userId}
      AND date >= date('now', '-${months} months')
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month ASC
    `;

    const result = db.exec(query);

    if (result.length === 0) {
      return res.json({ months: [] });
    }

    const monthsData = result[0].values.map((row: SqlRow) => ({
      month: row[0],
      total: toNumber(row[1]),
    }));

    res.json({ months: monthsData });
  } catch (error) {
    console.error("Get by month error:", error);
    res.status(500).json({ error: "Failed to get monthly data" });
  }
});

// Get spending trends
router.get("/trends", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();

    // Get last 30 days of spending
    const query = `
      SELECT date, SUM(amount) as total 
      FROM expenses 
      WHERE user_id = ${req.userId}
      AND date >= date('now', '-30 days')
      GROUP BY date
      ORDER BY date ASC
    `;

    const result = db.exec(query);

    if (result.length === 0) {
      return res.json({ trends: [] });
    }

    const trends = result[0].values.map((row: SqlRow) => ({
      date: row[0],
      total: toNumber(row[1]),
    }));

    res.json({ trends });
  } catch (error) {
    console.error("Get trends error:", error);
    res.status(500).json({ error: "Failed to get trends" });
  }
});

// Get recent transactions
router.get("/recent", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const { limit = "5" } = req.query;

    const result = db.exec(
      `SELECT * FROM expenses WHERE user_id = ${req.userId} ORDER BY date DESC, created_at DESC LIMIT ${limit}`,
    );

    if (result.length === 0) {
      return res.json({ expenses: [] });
    }

    const columns = result[0].columns;
    const expenses = result[0].values.map((row: SqlRow) => {
      const expense: Record<string, SqlCell> = {};
      columns.forEach((col: string, i: number) => {
        expense[col] = row[i];
      });
      return expense;
    });

    res.json({ expenses });
  } catch (error) {
    console.error("Get recent error:", error);
    res.status(500).json({ error: "Failed to get recent expenses" });
  }
});

// Get budget status
router.get(
  "/budget-status",
  authenticate,
  (req: AuthRequest, res: Response) => {
    try {
      const db = getDb();
      const userId = req.userId;

      // Get current month's start and end
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split("T")[0];
      const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        .toISOString()
        .split("T")[0];

      // Get all budgets
      const budgetsResult = db.exec(
        `SELECT * FROM budgets WHERE user_id = ${userId}`,
      );

      if (budgetsResult.length === 0) {
        return res.json({ budgets: [] });
      }

      const budgetColumns = budgetsResult[0].columns;
      const budgets = budgetsResult[0].values.map((row: SqlRow) => {
        const budget: Record<string, SqlCell> = {};
        budgetColumns.forEach((col: string, i: number) => {
          budget[col] = row[i];
        });
        return budget;
      });

      // Get spending for each budget
      const budgetStatuses = budgets.map((budget) => {
        let spent = 0;

        if (budget.category === "all" || !budget.category) {
          // Total budget
          const spentResult = db.exec(
            `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND date >= '${currentMonthStart}' AND date <= '${currentMonthEnd}'`,
          );
          spent = toNumber(spentResult[0]?.values[0]?.[0]);
        } else {
          // Category-specific budget
          const spentResult = db.exec(
            `SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = ${userId} AND category = '${budget.category}' AND date >= '${currentMonthStart}' AND date <= '${currentMonthEnd}'`,
          );
          spent = toNumber(spentResult[0]?.values[0]?.[0]);
        }

        const budgetAmount = toNumber(budget.amount);
        const percentage = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0;
        const remaining = budgetAmount - spent;

        return {
          ...budget,
          spent: Math.round(spent * 100) / 100,
          percentage: Math.round(percentage * 10) / 10,
          remaining: Math.round(remaining * 100) / 100,
          status:
            percentage >= 100
              ? "exceeded"
              : percentage >= 80
                ? "warning"
                : "ok",
        };
      });

      res.json({ budgets: budgetStatuses });
    } catch (error) {
      console.error("Get budget status error:", error);
      res.status(500).json({ error: "Failed to get budget status" });
    }
  },
);

export default router;

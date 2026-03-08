import { Router, Response } from "express";
import { getDb, saveDatabase } from "../db/index.js";
import { AuthRequest, authenticate } from "../middleware/auth.js";

const router = Router();
type SqlRow = (string | number | null | Uint8Array)[];

// Get all expenses with filters
router.get("/", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const {
      category,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      search,
      page = "1",
      limit = "20",
      sortBy = "date",
      sortOrder = "DESC",
    } = req.query;

    let query = `SELECT * FROM expenses WHERE user_id = ${req.userId}`;
    const params: any[] = [];

    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    if (startDate) {
      query += ` AND date >= ?`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND date <= ?`;
      params.push(endDate);
    }

    if (minAmount) {
      query += ` AND amount >= ?`;
      params.push(parseFloat(minAmount as string));
    }

    if (maxAmount) {
      query += ` AND amount <= ?`;
      params.push(parseFloat(maxAmount as string));
    }

    if (search) {
      query += ` AND (description LIKE ? OR merchant LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    // Sorting
    const validSortFields = ["date", "amount", "category", "created_at"];
    const sortField = validSortFields.includes(sortBy as string)
      ? sortBy
      : "date";
    const order = sortOrder === "ASC" ? "ASC" : "DESC";
    query += ` ORDER BY ${sortField} ${order}`;

    // Pagination
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const offset = (pageNum - 1) * limitNum;
    query += ` LIMIT ${limitNum} OFFSET ${offset}`;

    const result = db.exec(query, params);

    if (result.length === 0) {
      return res.json({ expenses: [], total: 0, page: pageNum, totalPages: 0 });
    }

    const columns = result[0].columns;
    const expenses = result[0].values.map((row: SqlRow) => {
      const expense: Record<string, string | number | null | Uint8Array> = {};
      columns.forEach((col: string, i: number) => {
        expense[col] = row[i];
      });
      return expense;
    });

    // Get total count
    let countQuery = `SELECT COUNT(*) as count FROM expenses WHERE user_id = ${req.userId}`;
    if (category) countQuery += ` AND category = '${category}'`;
    if (startDate) countQuery += ` AND date >= '${startDate}'`;
    if (endDate) countQuery += ` AND date <= '${endDate}'`;
    if (minAmount) countQuery += ` AND amount >= ${minAmount}`;
    if (maxAmount) countQuery += ` AND amount <= ${maxAmount}`;
    if (search)
      countQuery += ` AND (description LIKE '%${search}%' OR merchant LIKE '%${search}%')`;

    const countResult = db.exec(countQuery);
    const total = countResult[0].values[0][0] as number;
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      expenses,
      total,
      page: pageNum,
      totalPages,
      limit: limitNum,
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    res.status(500).json({ error: "Failed to get expenses" });
  }
});

// Get expense by ID
router.get("/:id", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();
    const result = db.exec(
      `SELECT * FROM expenses WHERE id = ${req.params.id} AND user_id = ${req.userId}`,
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    const columns = result[0].columns;
    const expense: Record<string, string | number | null | Uint8Array> = {};
    result[0].values[0].forEach((value: string | number | null | Uint8Array, i: number) => {
      expense[columns[i]] = value;
    });

    res.json(expense);
  } catch (error) {
    console.error("Get expense error:", error);
    res.status(500).json({ error: "Failed to get expense" });
  }
});

// Create expense
router.post("/", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const { amount, category, description, merchant, date, payment_method } =
      req.body;

    if (!amount || !category || !date) {
      return res
        .status(400)
        .json({ error: "Amount, category, and date are required" });
    }

    const db = getDb();
    db.run(
      `INSERT INTO expenses (user_id, amount, category, description, merchant, date, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId,
        amount,
        category,
        description || null,
        merchant || null,
        date,
        payment_method || null,
      ],
    );
    saveDatabase();

    const result = db.exec(`SELECT last_insert_rowid() as id`);
    const expenseId = result[0].values[0][0] as number;

    res.status(201).json({
      id: expenseId,
      user_id: req.userId,
      amount,
      category,
      description,
      merchant,
      date,
      payment_method,
    });
  } catch (error) {
    console.error("Create expense error:", error);
    res.status(500).json({ error: "Failed to create expense" });
  }
});

// Update expense
router.put("/:id", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const { amount, category, description, merchant, date, payment_method } =
      req.body;
    const db = getDb();

    // Check if expense exists and belongs to user
    const checkResult = db.exec(
      `SELECT id FROM expenses WHERE id = ${req.params.id} AND user_id = ${req.userId}`,
    );
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    // Build update query
    const updates: string[] = [];
    const values: any[] = [];

    if (amount !== undefined) {
      updates.push("amount = ?");
      values.push(amount);
    }
    if (category !== undefined) {
      updates.push("category = ?");
      values.push(category);
    }
    if (description !== undefined) {
      updates.push("description = ?");
      values.push(description);
    }
    if (merchant !== undefined) {
      updates.push("merchant = ?");
      values.push(merchant);
    }
    if (date !== undefined) {
      updates.push("date = ?");
      values.push(date);
    }
    if (payment_method !== undefined) {
      updates.push("payment_method = ?");
      values.push(payment_method);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(req.params.id);
    db.run(`UPDATE expenses SET ${updates.join(", ")} WHERE id = ?`, values);
    saveDatabase();

    res.json({ message: "Expense updated successfully" });
  } catch (error) {
    console.error("Update expense error:", error);
    res.status(500).json({ error: "Failed to update expense" });
  }
});

// Bulk delete expenses
router.delete(
  "/bulk/delete",
  authenticate,
  (req: AuthRequest, res: Response) => {
    try {
      const { ids } = req.body;

      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: "No expense IDs provided" });
      }

      const db = getDb();
      const idList = ids.join(",");

      // Only delete expenses belonging to user
      db.run(`DELETE FROM expenses WHERE id IN (${idList}) AND user_id = ?`, [
        req.userId,
      ]);
      saveDatabase();

      res.json({ message: "Expenses deleted successfully" });
    } catch (error) {
      console.error("Bulk delete error:", error);
      res.status(500).json({ error: "Failed to delete expenses" });
    }
  },
);

// Delete expense
router.delete("/:id", authenticate, (req: AuthRequest, res: Response) => {
  try {
    const db = getDb();

    // Check if expense exists and belongs to user
    const checkResult = db.exec(
      `SELECT id FROM expenses WHERE id = ${req.params.id} AND user_id = ${req.userId}`,
    );
    if (checkResult.length === 0 || checkResult[0].values.length === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    db.run(`DELETE FROM expenses WHERE id = ?`, [req.params.id]);
    saveDatabase();

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Delete expense error:", error);
    res.status(500).json({ error: "Failed to delete expense" });
  }
});

export default router;

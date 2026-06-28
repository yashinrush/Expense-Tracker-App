const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Helper to resolve or auto-create database user from Firebase UID
async function getOrRegisterUser(reqUser) {
  const { uid, email, name } = reqUser;
  
  try {
    // 1. Try to fetch existing user
    let res = await db.query('SELECT * FROM users WHERE firebase_uid = $1', [uid]);
    if (res.rows.length > 0) {
      return res.rows[0];
    }
    
    // 2. If not found, create new user profile
    const nameToUse = name || email ? email.split('@')[0] : 'Fintech User';
    const insertRes = await db.query(
      'INSERT INTO users (firebase_uid, email, name) VALUES ($1, $2, $3) RETURNING *',
      [uid, email || `${uid}@expense.com`, nameToUse]
    );
    console.log(`👤 New user registered: ${nameToUse} (${uid})`);
    return insertRes.rows[0];
  } catch (error) {
    console.error('Error resolving user:', error.message);
    throw error;
  }
}

// User Middleware to bind db user ID to request
async function bindDbUser(req, res, next) {
  try {
    const user = await getOrRegisterUser(req.user);
    req.dbUser = user;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve database user' });
  }
}

// ----------------------------------------------------
// 1. PROFILE API
// ----------------------------------------------------
router.get('/auth/profile', bindDbUser, async (req, res) => {
  res.json(req.dbUser);
});

router.put('/auth/profile', bindDbUser, async (req, res) => {
  const { name, currency, language, dark_mode, pin_lock, fingerprint_enabled, photo_url } = req.body;
  try {
    const result = await db.query(
      `UPDATE users 
       SET name = COALESCE($1, name), 
           currency = COALESCE($2, currency), 
           language = COALESCE($3, language), 
           dark_mode = COALESCE($4, dark_mode), 
           pin_lock = COALESCE($5, pin_lock), 
           fingerprint_enabled = COALESCE($6, fingerprint_enabled),
           photo_url = COALESCE($7, photo_url)
       WHERE id = $8 RETURNING *`,
      [name, currency, language, dark_mode, pin_lock, fingerprint_enabled, photo_url, req.dbUser.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user account
router.delete('/auth/profile', bindDbUser, async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = $1', [req.dbUser.id]);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Categories
router.get('/categories', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 2. TRANSACTIONS API (CRUD, SEARCH, FILTER)
// ----------------------------------------------------
router.get('/transactions', bindDbUser, async (req, res) => {
  const { search, category_id, type, payment_method, start_date, end_date, sort_by = 'date', order = 'DESC' } = req.query;
  
  let queryText = `
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = $1
  `;
  const queryParams = [req.dbUser.id];
  let paramCount = 1;

  if (search) {
    paramCount++;
    queryText += ` AND (t.merchant ILIKE $${paramCount} OR t.notes ILIKE $${paramCount} OR $${paramCount} = ANY(t.tags))`;
    queryParams.push(`%${search}%`);
  }

  if (category_id) {
    paramCount++;
    queryText += ` AND t.category_id = $${paramCount}`;
    queryParams.push(category_id);
  }

  if (type) {
    paramCount++;
    queryText += ` AND t.type = $${paramCount}`;
    queryParams.push(type);
  }

  if (payment_method) {
    paramCount++;
    queryText += ` AND t.payment_method = $${paramCount}`;
    queryParams.push(payment_method);
  }

  if (start_date) {
    paramCount++;
    queryText += ` AND t.date >= $${paramCount}`;
    queryParams.push(start_date);
  }

  if (end_date) {
    paramCount++;
    queryText += ` AND t.date <= $${paramCount}`;
    queryParams.push(end_date);
  }

  // Sanitize sort_by and order
  const validSortColumns = ['date', 'amount', 'merchant'];
  const sortCol = validSortColumns.includes(sort_by) ? `t.${sort_by}` : 't.date';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  queryText += ` ORDER BY ${sortCol} ${sortOrder}, t.id DESC`;

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/transactions', bindDbUser, async (req, res) => {
  const { amount, type, category_id, merchant, payment_method, date, time, notes, receipt_url, location, tags, is_recurring, recurring_period } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO transactions 
       (user_id, amount, type, category_id, merchant, payment_method, date, time, notes, receipt_url, location, tags, is_recurring, recurring_period) 
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE), $8, $9, $10, $11, $12, $13, $14) 
       RETURNING *`,
      [req.dbUser.id, amount, type, category_id, merchant, payment_method, date, time, notes, receipt_url, location, tags, is_recurring, recurring_period]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/transactions/:id', bindDbUser, async (req, res) => {
  const { amount, type, category_id, merchant, payment_method, date, time, notes, receipt_url, location, tags, is_recurring, recurring_period } = req.body;
  try {
    const result = await db.query(
      `UPDATE transactions 
       SET amount = COALESCE($1, amount), 
           type = COALESCE($2, type), 
           category_id = COALESCE($3, category_id), 
           merchant = COALESCE($4, merchant), 
           payment_method = COALESCE($5, payment_method), 
           date = COALESCE($6, date), 
           time = COALESCE($7, time), 
           notes = COALESCE($8, notes), 
           receipt_url = COALESCE($9, receipt_url), 
           location = COALESCE($10, location), 
           tags = COALESCE($11, tags), 
           is_recurring = COALESCE($12, is_recurring), 
           recurring_period = COALESCE($13, recurring_period)
       WHERE id = $14 AND user_id = $15 
       RETURNING *`,
      [amount, type, category_id, merchant, payment_method, date, time, notes, receipt_url, location, tags, is_recurring, recurring_period, req.params.id, req.dbUser.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Transaction not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/transactions/:id', bindDbUser, async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.dbUser.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 3. BUDGETS API (CRUD, CHECKS)
// ----------------------------------------------------
router.get('/budgets', bindDbUser, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT b.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
       COALESCE((
         SELECT SUM(amount) FROM transactions 
         WHERE user_id = b.user_id 
           AND category_id = b.category_id 
           AND type = 'expense'
           AND date BETWEEN b.start_date AND b.end_date
       ), 0) as spent
       FROM budgets b
       LEFT JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = $1`,
      [req.dbUser.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/budgets', bindDbUser, async (req, res) => {
  const { amount, period, category_id, start_date, end_date } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO budgets (user_id, amount, period, category_id, start_date, end_date) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       ON CONFLICT (user_id, category_id, period) 
       DO UPDATE SET amount = EXCLUDED.amount, start_date = EXCLUDED.start_date, end_date = EXCLUDED.end_date
       RETURNING *`,
      [req.dbUser.id, amount, period, category_id, start_date, end_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/budgets/:id', bindDbUser, async (req, res) => {
  try {
    await db.query('DELETE FROM budgets WHERE id = $1 AND user_id = $2', [req.params.id, req.dbUser.id]);
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 4. BILLS API (REMINDERS)
// ----------------------------------------------------
router.get('/bills', bindDbUser, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM bills WHERE user_id = $1 ORDER BY due_date ASC',
      [req.dbUser.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/bills', bindDbUser, async (req, res) => {
  const { amount, name, category, due_date, is_recurring, recurring_period } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO bills (user_id, amount, name, category, due_date, is_recurring, recurring_period) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.dbUser.id, amount, name, category, due_date, is_recurring, recurring_period]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/bills/:id', bindDbUser, async (req, res) => {
  const { status, amount, due_date } = req.body;
  try {
    const result = await db.query(
      `UPDATE bills SET status = COALESCE($1, status), amount = COALESCE($2, amount), due_date = COALESCE($3, due_date)
       WHERE id = $4 AND user_id = $5 RETURNING *`,
      [status, amount, due_date, req.params.id, req.dbUser.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/bills/:id', bindDbUser, async (req, res) => {
  try {
    await db.query('DELETE FROM bills WHERE id = $1 AND user_id = $2', [req.params.id, req.dbUser.id]);
    res.json({ message: 'Bill removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 5. SAVINGS GOALS API
// ----------------------------------------------------
router.get('/goals', bindDbUser, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM goals WHERE user_id = $1 ORDER BY deadline ASC',
      [req.dbUser.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/goals', bindDbUser, async (req, res) => {
  const { name, target_amount, saved_amount, deadline } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO goals (user_id, name, target_amount, saved_amount, deadline) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.dbUser.id, name, target_amount, saved_amount, deadline]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/goals/:id', bindDbUser, async (req, res) => {
  const { saved_amount, target_amount, name } = req.body;
  try {
    const result = await db.query(
      `UPDATE goals SET saved_amount = COALESCE($1, saved_amount), target_amount = COALESCE($2, target_amount), name = COALESCE($3, name)
       WHERE id = $4 AND user_id = $5 RETURNING *`,
      [saved_amount, target_amount, name, req.params.id, req.dbUser.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/goals/:id', bindDbUser, async (req, res) => {
  try {
    await db.query('DELETE FROM goals WHERE id = $1 AND user_id = $2', [req.params.id, req.dbUser.id]);
    res.json({ message: 'Goal deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 6. REPORTS & ANALYTICS API
// ----------------------------------------------------
router.get('/reports/dashboard', bindDbUser, async (req, res) => {
  const userId = req.dbUser.id;
  try {
    // Current Balance, Monthly Income, Monthly Expense, Savings
    const statsQuery = `
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expense
      FROM transactions 
      WHERE user_id = $1
    `;
    const statsRes = await db.query(statsQuery, [userId]);
    const { total_income, total_expense } = statsRes.rows[0];

    // Current month calculations
    const monthlyQuery = `
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as monthly_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as monthly_expense
      FROM transactions 
      WHERE user_id = $1 AND EXTRACT(MONTH FROM date) = EXTRACT(MONTH FROM CURRENT_DATE) 
        AND EXTRACT(YEAR FROM date) = EXTRACT(YEAR FROM CURRENT_DATE)
    `;
    const monthlyRes = await db.query(monthlyQuery, [userId]);
    const { monthly_income, monthly_expense } = monthlyRes.rows[0];

    // Recent Transactions
    const recentTxQuery = `
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color 
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1
      ORDER BY t.date DESC, t.id DESC
      LIMIT 5
    `;
    const recentTxRes = await db.query(recentTxQuery, [userId]);

    // Upcoming Bills
    const billsQuery = `
      SELECT * FROM bills 
      WHERE user_id = $1 AND status = 'unpaid' AND due_date >= CURRENT_DATE
      ORDER BY due_date ASC
      LIMIT 3
    `;
    const billsRes = await db.query(billsQuery, [userId]);

    res.json({
      balance: parseFloat(total_income) - parseFloat(total_expense),
      savings: Math.max(0, parseFloat(total_income) - parseFloat(total_expense)),
      monthlyIncome: parseFloat(monthly_income),
      monthlyExpense: parseFloat(monthly_expense),
      recentTransactions: recentTxRes.rows,
      upcomingBills: billsRes.rows,
      financialTip: "Save at least 20% of your monthly income. Track micro-expenses like quick snacks, which quickly add up to large percentages!"
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/reports/analytics', bindDbUser, async (req, res) => {
  const userId = req.dbUser.id;
  try {
    // 1. Pie Chart - Category Breakdown (Expenses)
    const categoryBreakdownQuery = `
      SELECT c.name as category, SUM(t.amount) as amount, c.color
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = $1 AND t.type = 'expense'
        AND t.date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY c.name, c.color
      ORDER BY amount DESC
    `;
    const categoryBreakdownRes = await db.query(categoryBreakdownQuery, [userId]);

    // 2. Bar Chart - Income vs Expense comparison (last 6 months)
    const monthlyTrendQuery = `
      SELECT 
        TO_CHAR(date, 'Mon') as month,
        EXTRACT(MONTH FROM date) as month_num,
        EXTRACT(YEAR FROM date) as year,
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM transactions
      WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '6 months'
      GROUP BY TO_CHAR(date, 'Mon'), EXTRACT(MONTH FROM date), EXTRACT(YEAR FROM date)
      ORDER BY year ASC, month_num ASC
    `;
    const monthlyTrendRes = await db.query(monthlyTrendQuery, [userId]);

    // 3. Payment Method breakdown
    const paymentMethodQuery = `
      SELECT payment_method, SUM(amount) as amount
      FROM transactions
      WHERE user_id = $1 AND type = 'expense'
      GROUP BY payment_method
      ORDER BY amount DESC
    `;
    const paymentMethodRes = await db.query(paymentMethodQuery, [userId]);

    res.json({
      categoryBreakdown: categoryBreakdownRes.rows.map(row => ({
        name: row.category,
        amount: parseFloat(row.amount),
        color: row.color,
        legendFontColor: '#A0A0A0',
        legendFontSize: 12
      })),
      monthlyTrend: {
        labels: monthlyTrendRes.rows.map(r => r.month),
        income: monthlyTrendRes.rows.map(r => parseFloat(r.income)),
        expense: monthlyTrendRes.rows.map(r => parseFloat(r.expense))
      },
      paymentMethods: paymentMethodRes.rows.map(row => ({
        method: row.payment_method,
        amount: parseFloat(row.amount)
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// 7. NOTIFICATIONS API
// ----------------------------------------------------
router.get('/notifications', bindDbUser, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30',
      [req.dbUser.id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/notifications/:id/read', bindDbUser, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET read = TRUE WHERE id = $1 AND user_id = $2',
      [req.params.id, req.dbUser.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

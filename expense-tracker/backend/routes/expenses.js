const express = require('express');
const pool = require('../db/pool');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// All expense routes require a valid JWT
router.use(authenticateToken);

// GET /api/expenses - list all expenses for logged-in user
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT e.id, e.amount, e.description, e.expense_date, c.name AS category
       FROM expenses e
       JOIN categories c ON e.category_id = c.id
       WHERE e.user_id = $1
       ORDER BY e.expense_date DESC, e.id DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
});

// POST /api/expenses - add new expense
router.post('/', async (req, res) => {
  const { amount, category_id, description, expense_date } = req.body;

  if (!amount || !category_id) {
    return res.status(400).json({ error: 'Amount and category are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO expenses (user_id, category_id, amount, description, expense_date)
       VALUES ($1, $2, $3, $4, COALESCE($5, CURRENT_DATE))
       RETURNING id, amount, description, expense_date, category_id`,
      [req.user.id, category_id, amount, description || null, expense_date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add expense' });
  }
});

// DELETE /api/expenses/:id - delete an expense
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
});

// GET /api/expenses/summary - category-wise totals for current month
router.get('/summary', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.name AS category, SUM(e.amount) AS total
       FROM expenses e
       JOIN categories c ON e.category_id = c.id
       WHERE e.user_id = $1
         AND date_trunc('month', e.expense_date) = date_trunc('month', CURRENT_DATE)
       GROUP BY c.name
       ORDER BY total DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// GET /api/expenses/categories - list all categories
router.get('/meta/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

module.exports = router;

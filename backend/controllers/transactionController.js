const pool = require('../config/db');

// @desc    Get all inventory transactions
// @route   GET /api/transactions
// @access  Public
exports.getTransactions = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.*, p.sku AS product_sku 
       FROM inventory_transactions t
       LEFT JOIN products p ON t.product_id = p.id
       ORDER BY t.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

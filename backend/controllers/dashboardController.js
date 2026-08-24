const pool = require('../config/db');

// @desc    Get dashboard statistics and chart data
// @route   GET /api/dashboard/stats
// @access  Public
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Run all count and sum queries in parallel
    const [
      [totalProductsRes],
      [totalStockRes],
      [lowStockRes],
      [outOfStockRes],
      [totalValueRes],
      [totalCategoriesRes],
      [totalSuppliersRes],
      [stockByCategoryRes],
      [valueByCategoryRes],
      [recentLowStockItems]
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) AS count FROM products'),
      pool.query('SELECT SUM(quantity) AS sum FROM products'),
      pool.query('SELECT COUNT(*) AS count FROM products WHERE quantity > 0 AND quantity <= minimum_stock_level'),
      pool.query('SELECT COUNT(*) AS count FROM products WHERE quantity = 0'),
      pool.query('SELECT SUM(quantity * unit_price) AS sum FROM products'),
      pool.query('SELECT COUNT(*) AS count FROM categories'),
      pool.query('SELECT COUNT(*) AS count FROM suppliers'),
      
      // Charts data
      pool.query(`
        SELECT c.name AS name, SUM(p.quantity) AS value 
        FROM products p 
        JOIN categories c ON p.category_id = c.id 
        GROUP BY c.id, c.name
      `),
      pool.query(`
        SELECT c.name AS name, SUM(p.quantity * p.unit_price) AS value 
        FROM products p 
        JOIN categories c ON p.category_id = c.id 
        GROUP BY c.id, c.name
      `),
      pool.query(`
        SELECT name, quantity, minimum_stock_level 
        FROM products 
        WHERE quantity <= minimum_stock_level
        ORDER BY quantity ASC
        LIMIT 5
      `)
    ]);

    res.json({
      summary: {
        totalProducts: totalProductsRes[0].count || 0,
        totalStockUnits: parseInt(totalStockRes[0].sum || '0'),
        lowStockItems: lowStockRes[0].count || 0,
        outOfStockItems: outOfStockRes[0].count || 0,
        totalInventoryValue: parseFloat(totalValueRes[0].sum || '0.00'),
        categoriesCount: totalCategoriesRes[0].count || 0,
        suppliersCount: totalSuppliersRes[0].count || 0
      },
      charts: {
        stockByCategory: stockByCategoryRes,
        valueByCategory: valueByCategoryRes.map(item => ({
          name: item.name,
          value: parseFloat(item.value || '0.00')
        })),
        lowStockItems: recentLowStockItems
      }
    });
  } catch (error) {
    next(error);
  }
};

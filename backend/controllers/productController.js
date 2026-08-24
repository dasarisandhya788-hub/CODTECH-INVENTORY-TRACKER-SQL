const pool = require('../config/db');

// Helper to log transaction
const logTransaction = async (connection, productId, productName, type, qtyChanged, prevQty, newQty) => {
  await connection.query(
    `INSERT INTO inventory_transactions 
     (product_id, product_name, transaction_type, quantity_changed, previous_quantity, new_quantity) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [productId, productName, type, qtyChanged, prevQty, newQty]
  );
};

// @desc    Get all products (with search, filter, and sort)
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, supplier, status, sort, order } = req.query;

    let query = `
      SELECT p.*, 
             (p.quantity * p.unit_price) AS total_value,
             c.name AS category_name, 
             s.name AS supplier_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      WHERE 1=1
    `;
    const queryParams = [];

    // Search filter (Product Name, SKU, Category Name, Supplier Name)
    if (search && search.trim() !== '') {
      const searchPattern = `%${search.trim()}%`;
      query += ` AND (p.name LIKE ? OR p.sku LIKE ? OR c.name LIKE ? OR s.name LIKE ?)`;
      queryParams.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Category filter
    if (category) {
      query += ` AND p.category_id = ?`;
      queryParams.push(category);
    }

    // Supplier filter
    if (supplier) {
      query += ` AND p.supplier_id = ?`;
      queryParams.push(supplier);
    }

    // Stock Status filter
    if (status) {
      if (status === 'In Stock') {
        query += ` AND p.quantity > p.minimum_stock_level`;
      } else if (status === 'Low Stock') {
        query += ` AND p.quantity > 0 AND p.quantity <= p.minimum_stock_level`;
      } else if (status === 'Out of Stock') {
        query += ` AND p.quantity = 0`;
      }
    }

    // Sorting Whitelist to prevent SQL Injection
    const allowedSortFields = {
      name: 'p.name',
      quantity: 'p.quantity',
      unit_price: 'p.unit_price',
      total_value: 'total_value',
      created_at: 'p.created_at',
      updated_at: 'p.updated_at'
    };

    const sortField = allowedSortFields[sort] || 'p.created_at';
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${sortField} ${sortOrder}`;

    const [rows] = await pool.query(query, queryParams);
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT p.*, 
              (p.quantity * p.unit_price) AS total_value,
              c.name AS category_name, 
              s.name AS supplier_name 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN suppliers s ON p.supplier_id = s.id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Public
exports.createProduct = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const {
      name,
      sku,
      category_id,
      supplier_id,
      quantity,
      minimum_stock_level,
      unit_price,
      description
    } = req.body;

    // Backend Validations
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Product name is required' });
    }
    if (!sku || sku.trim() === '') {
      return res.status(400).json({ error: 'SKU is required' });
    }

    const qty = parseInt(quantity || '0');
    const minStock = parseInt(minimum_stock_level || '0');
    const price = parseFloat(unit_price || '0.00');

    if (qty < 0) {
      return res.status(400).json({ error: 'Quantity cannot be negative' });
    }
    if (minStock < 0) {
      return res.status(400).json({ error: 'Minimum stock level cannot be negative' });
    }
    if (price < 0) {
      return res.status(400).json({ error: 'Unit price cannot be negative' });
    }

    // SKU uniqueness check
    const [existingSku] = await connection.query('SELECT id FROM products WHERE sku = ?', [sku.trim()]);
    if (existingSku.length > 0) {
      return res.status(400).json({ error: `SKU '${sku.trim()}' is already in use by another product` });
    }

    // Category and Supplier existence verification if provided
    if (category_id) {
      const [cat] = await connection.query('SELECT id FROM categories WHERE id = ?', [category_id]);
      if (cat.length === 0) {
        return res.status(400).json({ error: 'Selected category does not exist' });
      }
    }
    if (supplier_id) {
      const [sup] = await connection.query('SELECT id FROM suppliers WHERE id = ?', [supplier_id]);
      if (sup.length === 0) {
        return res.status(400).json({ error: 'Selected supplier does not exist' });
      }
    }

    // Insert Product
    const [result] = await connection.query(
      `INSERT INTO products 
       (name, sku, category_id, supplier_id, quantity, minimum_stock_level, unit_price, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        sku.trim(),
        category_id || null,
        supplier_id || null,
        qty,
        minStock,
        price,
        description ? description.trim() : null
      ]
    );

    const newProductId = result.insertId;

    // Log the transaction
    await logTransaction(connection, newProductId, name.trim(), 'Product Created', qty, 0, qty);

    await connection.commit();
    res.status(201).json({
      id: newProductId,
      message: 'Product created successfully'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// @desc    Update an existing product
// @route   PUT /api/products/:id
// @access  Public
exports.updateProduct = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const {
      name,
      sku,
      category_id,
      supplier_id,
      quantity,
      minimum_stock_level,
      unit_price,
      description
    } = req.body;

    // Fetch existing product status
    const [existing] = await connection.query('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const currentProduct = existing[0];

    // Validations
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Product name is required' });
    }
    if (!sku || sku.trim() === '') {
      return res.status(400).json({ error: 'SKU is required' });
    }

    const qty = parseInt(quantity !== undefined ? quantity : currentProduct.quantity);
    const minStock = parseInt(minimum_stock_level !== undefined ? minimum_stock_level : currentProduct.minimum_stock_level);
    const price = parseFloat(unit_price !== undefined ? unit_price : currentProduct.unit_price);

    if (qty < 0) {
      return res.status(400).json({ error: 'Quantity cannot be negative' });
    }
    if (minStock < 0) {
      return res.status(400).json({ error: 'Minimum stock level cannot be negative' });
    }
    if (price < 0) {
      return res.status(400).json({ error: 'Unit price cannot be negative' });
    }

    // SKU uniqueness check (if changed)
    if (sku.trim() !== currentProduct.sku) {
      const [existingSku] = await connection.query('SELECT id FROM products WHERE sku = ? AND id != ?', [sku.trim(), id]);
      if (existingSku.length > 0) {
        return res.status(400).json({ error: `SKU '${sku.trim()}' is already in use by another product` });
      }
    }

    // Category and Supplier verification
    if (category_id) {
      const [cat] = await connection.query('SELECT id FROM categories WHERE id = ?', [category_id]);
      if (cat.length === 0) {
        return res.status(400).json({ error: 'Selected category does not exist' });
      }
    }
    if (supplier_id) {
      const [sup] = await connection.query('SELECT id FROM suppliers WHERE id = ?', [supplier_id]);
      if (sup.length === 0) {
        return res.status(400).json({ error: 'Selected supplier does not exist' });
      }
    }

    // Update product
    await connection.query(
      `UPDATE products 
       SET name = ?, sku = ?, category_id = ?, supplier_id = ?, quantity = ?, minimum_stock_level = ?, unit_price = ?, description = ?
       WHERE id = ?`,
      [
        name.trim(),
        sku.trim(),
        category_id || null,
        supplier_id || null,
        qty,
        minStock,
        price,
        description ? description.trim() : null,
        id
      ]
    );

    // If quantity changed, log transaction
    if (qty !== currentProduct.quantity) {
      const difference = qty - currentProduct.quantity;
      const type = difference > 0 ? 'Stock Added' : 'Stock Removed';
      await logTransaction(
        connection,
        id,
        name.trim(),
        type,
        difference,
        currentProduct.quantity,
        qty
      );
    } else {
      // Just a standard update without quantity shift
      await logTransaction(
        connection,
        id,
        name.trim(),
        'Product Updated',
        0,
        currentProduct.quantity,
        qty
      );
    }

    await connection.commit();
    res.json({
      id: parseInt(id),
      message: 'Product updated successfully'
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Public
exports.deleteProduct = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;

    // Check if product exists
    const [existing] = await connection.query('SELECT name, quantity FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const { name, quantity } = existing[0];

    // Log the deletion transaction (product_id becomes null in database due to foreign key NULL rule, but name is saved)
    await logTransaction(connection, null, name, 'Product Deleted', -quantity, quantity, 0);

    // Delete product
    await connection.query('DELETE FROM products WHERE id = ?', [id]);

    await connection.commit();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// @desc    Adjust product stock quantity (Add / Remove)
// @route   POST /api/products/:id/stock
// @access  Public
exports.adjustStock = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { action, quantity } = req.body; // action: 'add' or 'remove', quantity: numeric

    const qtyChange = parseInt(quantity);

    if (isNaN(qtyChange) || qtyChange <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer' });
    }

    if (action !== 'add' && action !== 'remove') {
      return res.status(400).json({ error: "Action must be either 'add' or 'remove'" });
    }

    // Fetch existing product
    const [existing] = await connection.query('SELECT name, quantity FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const { name, quantity: currentQty } = existing[0];

    let newQty = currentQty;
    let signedChange = 0;
    let transactionType = '';

    if (action === 'add') {
      newQty = currentQty + qtyChange;
      signedChange = qtyChange;
      transactionType = 'Stock Added';
    } else if (action === 'remove') {
      newQty = currentQty - qtyChange;
      signedChange = -qtyChange;
      transactionType = 'Stock Removed';

      if (newQty < 0) {
        return res.status(400).json({
          error: `Insufficient stock. Cannot remove ${qtyChange} units. Only ${currentQty} units are available.`
        });
      }
    }

    // Update quantity
    await connection.query('UPDATE products SET quantity = ? WHERE id = ?', [newQty, id]);

    // Log the transaction
    await logTransaction(connection, id, name, transactionType, signedChange, currentQty, newQty);

    await connection.commit();
    res.json({
      id: parseInt(id),
      previous_quantity: currentQty,
      new_quantity: newQty,
      message: `Stock successfully ${action === 'add' ? 'increased' : 'decreased'} by ${qtyChange} units.`
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

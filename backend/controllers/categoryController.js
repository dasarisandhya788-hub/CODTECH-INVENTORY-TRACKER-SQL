const pool = require('../config/db');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Public
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if category already exists
    const [existing] = await pool.query('SELECT id FROM categories WHERE name = ?', [name.trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Category name already exists' });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name.trim(), description ? description.trim() : null]
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      description: description ? description.trim() : null,
      message: 'Category created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Public
exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Category name is required' });
    }

    // Check if category exists
    const [cat] = await pool.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (cat.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check unique constraint for another category
    const [existing] = await pool.query('SELECT id FROM categories WHERE name = ? AND id != ?', [name.trim(), id]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Another category with this name already exists' });
    }

    await pool.query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name.trim(), description ? description.trim() : null, id]
    );

    res.json({
      id: parseInt(id),
      name: name.trim(),
      description: description ? description.trim() : null,
      message: 'Category updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Public
exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const [cat] = await pool.query('SELECT id FROM categories WHERE id = ?', [id]);
    if (cat.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Delete category
    await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

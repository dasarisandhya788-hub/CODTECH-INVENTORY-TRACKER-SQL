const pool = require('../config/db');

// @desc    Get all suppliers
// @route   GET /api/suppliers
// @access  Public
exports.getSuppliers = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM suppliers ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a supplier
// @route   POST /api/suppliers
// @access  Public
exports.createSupplier = async (req, res, next) => {
  try {
    const { name, contact_person, email, phone, address } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Supplier name is required' });
    }

    const [result] = await pool.query(
      'INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)',
      [
        name.trim(),
        contact_person ? contact_person.trim() : null,
        email ? email.trim() : null,
        phone ? phone.trim() : null,
        address ? address.trim() : null
      ]
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      contact_person: contact_person ? contact_person.trim() : null,
      email: email ? email.trim() : null,
      phone: phone ? phone.trim() : null,
      address: address ? address.trim() : null,
      message: 'Supplier created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a supplier
// @route   PUT /api/suppliers/:id
// @access  Public
exports.updateSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, contact_person, email, phone, address } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Supplier name is required' });
    }

    // Check if supplier exists
    const [sup] = await pool.query('SELECT id FROM suppliers WHERE id = ?', [id]);
    if (sup.length === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    await pool.query(
      'UPDATE suppliers SET name = ?, contact_person = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [
        name.trim(),
        contact_person ? contact_person.trim() : null,
        email ? email.trim() : null,
        phone ? phone.trim() : null,
        address ? address.trim() : null,
        id
      ]
    );

    res.json({
      id: parseInt(id),
      name: name.trim(),
      contact_person: contact_person ? contact_person.trim() : null,
      email: email ? email.trim() : null,
      phone: phone ? phone.trim() : null,
      address: address ? address.trim() : null,
      message: 'Supplier updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a supplier
// @route   DELETE /api/suppliers/:id
// @access  Public
exports.deleteSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if supplier exists
    const [sup] = await pool.query('SELECT id FROM suppliers WHERE id = ?', [id]);
    if (sup.length === 0) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    // Delete supplier
    await pool.query('DELETE FROM suppliers WHERE id = ?', [id]);
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    next(error);
  }
};

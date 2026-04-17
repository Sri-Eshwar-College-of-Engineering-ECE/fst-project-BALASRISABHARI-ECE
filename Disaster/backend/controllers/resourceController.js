const pool = require('../utils/db');

// @desc    Get all resources
// @route   GET /api/resources
// @access  Private
const getResources = async (req, res) => {
  const { category, available } = req.query;
  let query = 'SELECT r.*, u.name as added_by_name FROM resources r LEFT JOIN users u ON r.added_by = u.id';
  const conditions = [];
  const values = [];
  if (category) { conditions.push(`r.category = $${values.length + 1}`); values.push(category); }
  if (available !== undefined) { conditions.push(`r.is_available = $${values.length + 1}`); values.push(available === 'true'); }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY r.created_at DESC';
  try {
    const result = await pool.query(query, values);
    res.json({ success: true, resources: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
const getResourceById = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT r.*, u.name as added_by_name FROM resources r LEFT JOIN users u ON r.added_by = u.id WHERE r.id = $1',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create resource
// @route   POST /api/resources
// @access  Admin
const createResource = async (req, res) => {
  const { name, category, quantity, unit, location_name, latitude, longitude } = req.body;
  if (!name || !category || quantity === undefined) {
    return res.status(400).json({ success: false, message: 'Name, category and quantity are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO resources (name, category, quantity, unit, location_name, latitude, longitude, added_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [name, category, quantity, unit || 'units', location_name, latitude || null, longitude || null, req.user.id]
    );
    res.status(201).json({ success: true, resource: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Admin
const updateResource = async (req, res) => {
  const { name, category, quantity, unit, location_name, latitude, longitude, is_available } = req.body;
  try {
    const result = await pool.query(
      `UPDATE resources SET
        name = COALESCE($1, name), category = COALESCE($2, category),
        quantity = COALESCE($3, quantity), unit = COALESCE($4, unit),
        location_name = COALESCE($5, location_name), latitude = COALESCE($6, latitude),
        longitude = COALESCE($7, longitude), is_available = COALESCE($8, is_available),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 RETURNING *`,
      [name, category, quantity, unit, location_name, latitude, longitude, is_available, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Admin
const deleteResource = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM resources WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, message: 'Resource deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getResources, getResourceById, createResource, updateResource, deleteResource };

const pool = require('../utils/db');

// @desc    Get all requests
// @route   GET /api/requests
// @access  Admin/Volunteer: all | User: own
const getRequests = async (req, res) => {
  try {
    let result;
    if (req.user.role === 'user') {
      result = await pool.query(
        `SELECT r.*, u.name as user_name FROM requests r JOIN users u ON r.user_id = u.id
         WHERE r.user_id = $1 ORDER BY r.created_at DESC`,
        [req.user.id]
      );
    } else {
      result = await pool.query(
        `SELECT r.*, u.name as user_name, u.phone as user_phone FROM requests r
         JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC`
      );
    }
    res.json({ success: true, requests: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single request
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name, u.phone as user_phone FROM requests r
       JOIN users u ON r.user_id = u.id WHERE r.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Request not found' });
    const request = result.rows[0];
    // Users can only view their own requests
    if (req.user.role === 'user' && request.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create a new help request
// @route   POST /api/requests
// @access  User
const createRequest = async (req, res) => {
  const { category, description, quantity_needed, location_name, latitude, longitude, urgency } = req.body;
  if (!category) return res.status(400).json({ success: false, message: 'Category is required' });
  try {
    const result = await pool.query(
      `INSERT INTO requests (user_id, category, description, quantity_needed, location_name, latitude, longitude, urgency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, category, description, quantity_needed || 1, location_name, latitude || null, longitude || null, urgency || 'Normal']
    );
    res.status(201).json({ success: true, request: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update request status (Admin)
// @route   PUT /api/requests/:id/status
// @access  Admin
const updateRequestStatus = async (req, res) => {
  const { status, admin_notes } = req.body;
  const validStatuses = ['Pending', 'Approved', 'Delivered', 'Rejected'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }
  try {
    const result = await pool.query(
      `UPDATE requests SET status = $1, admin_notes = COALESCE($2, admin_notes), updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 RETURNING *`,
      [status, admin_notes, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, request: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Admin
const deleteRequest = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM requests WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Request not found' });
    res.json({ success: true, message: 'Request deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getRequests, getRequestById, createRequest, updateRequestStatus, deleteRequest };

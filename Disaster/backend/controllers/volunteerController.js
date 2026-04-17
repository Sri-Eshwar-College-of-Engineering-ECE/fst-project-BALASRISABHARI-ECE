const pool = require('../utils/db');

// @desc    Get all volunteers
// @route   GET /api/volunteers
// @access  Admin
const getVolunteers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, location_name, is_available, created_at
       FROM users WHERE role = 'volunteer' ORDER BY created_at DESC`
    );
    res.json({ success: true, volunteers: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all volunteer tasks
// @route   GET /api/volunteers/tasks
// @access  Admin/Volunteer
const getTasks = async (req, res) => {
  try {
    let result;
    if (req.user.role === 'volunteer') {
      result = await pool.query(
        `SELECT vt.*, u.name as volunteer_name, r.category, r.description, r.location_name, r.urgency
         FROM volunteer_tasks vt
         JOIN users u ON vt.volunteer_id = u.id
         JOIN requests r ON vt.request_id = r.id
         WHERE vt.volunteer_id = $1 ORDER BY vt.assigned_at DESC`,
        [req.user.id]
      );
    } else {
      result = await pool.query(
        `SELECT vt.*, u.name as volunteer_name, u.phone as volunteer_phone,
         r.category, r.description, r.location_name, r.urgency, r.status as request_status
         FROM volunteer_tasks vt
         JOIN users u ON vt.volunteer_id = u.id
         JOIN requests r ON vt.request_id = r.id
         ORDER BY vt.assigned_at DESC`
      );
    }
    res.json({ success: true, tasks: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Assign task to a volunteer
// @route   POST /api/volunteers/tasks
// @access  Admin
const assignTask = async (req, res) => {
  const { volunteer_id, request_id, notes } = req.body;
  if (!volunteer_id || !request_id) {
    return res.status(400).json({ success: false, message: 'volunteer_id and request_id are required' });
  }
  try {
    // Verify volunteer exists and is available
    const volResult = await pool.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'volunteer'", [volunteer_id]
    );
    if (!volResult.rows.length) {
      return res.status(404).json({ success: false, message: 'Volunteer not found' });
    }
    const result = await pool.query(
      `INSERT INTO volunteer_tasks (volunteer_id, request_id, notes)
       VALUES ($1, $2, $3) RETURNING *`,
      [volunteer_id, request_id, notes || null]
    );
    res.status(201).json({ success: true, task: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update task status
// @route   PUT /api/volunteers/tasks/:id
// @access  Volunteer/Admin
const updateTaskStatus = async (req, res) => {
  const { assignment_status, notes } = req.body;
  const validStatuses = ['Assigned', 'In Progress', 'Completed', 'Cancelled'];
  if (!validStatuses.includes(assignment_status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }
  try {
    const completed_at = assignment_status === 'Completed' ? new Date() : null;
    const result = await pool.query(
      `UPDATE volunteer_tasks SET assignment_status = $1, notes = COALESCE($2, notes),
       completed_at = COALESCE($3, completed_at)
       WHERE id = $4 RETURNING *`,
      [assignment_status, notes, completed_at, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, task: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Toggle volunteer availability
// @route   PUT /api/volunteers/:id/availability
// @access  Volunteer/Admin
const updateAvailability = async (req, res) => {
  const { is_available } = req.body;
  try {
    const result = await pool.query(
      "UPDATE users SET is_available = $1 WHERE id = $2 AND role = 'volunteer' RETURNING id, name, is_available",
      [is_available, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Volunteer not found' });
    res.json({ success: true, volunteer: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getVolunteers, getTasks, assignTask, updateTaskStatus, updateAvailability };

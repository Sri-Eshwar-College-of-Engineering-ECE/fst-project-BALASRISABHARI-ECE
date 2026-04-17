const pool = require('../utils/db');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Admin/Volunteer
const getStats = async (req, res) => {
  try {
    const [totalResources, totalQuantity, activeRequests, pendingRequests, volunteersAvailable, totalUsers, recentRequests, resourcesByCategory] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM resources WHERE is_available = true'),
      pool.query('SELECT COALESCE(SUM(quantity), 0) as total FROM resources WHERE is_available = true'),
      pool.query("SELECT COUNT(*) as count FROM requests WHERE status IN ('Pending', 'Approved')"),
      pool.query("SELECT COUNT(*) as count FROM requests WHERE status = 'Pending'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'volunteer' AND is_available = true"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'user'"),
      pool.query(
        `SELECT r.id, r.category, r.status, r.urgency, r.location_name, r.created_at, u.name as user_name
         FROM requests r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC LIMIT 5`
      ),
      pool.query(
        `SELECT category, COUNT(*) as count, SUM(quantity) as total_quantity
         FROM resources GROUP BY category ORDER BY category`
      ),
    ]);

    res.json({
      success: true,
      stats: {
        totalResources: parseInt(totalResources.rows[0].count),
        totalQuantity: parseInt(totalQuantity.rows[0].total),
        activeRequests: parseInt(activeRequests.rows[0].count),
        pendingRequests: parseInt(pendingRequests.rows[0].count),
        volunteersAvailable: parseInt(volunteersAvailable.rows[0].count),
        totalUsers: parseInt(totalUsers.rows[0].count),
        recentRequests: recentRequests.rows,
        resourcesByCategory: resourcesByCategory.rows,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get user-specific stats
// @route   GET /api/dashboard/my-stats
// @access  User
const getMyStats = async (req, res) => {
  try {
    const [myRequests, myPending, myApproved, myDelivered] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM requests WHERE user_id = $1', [req.user.id]),
      pool.query("SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = 'Pending'", [req.user.id]),
      pool.query("SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = 'Approved'", [req.user.id]),
      pool.query("SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = 'Delivered'", [req.user.id]),
    ]);
    res.json({
      success: true,
      stats: {
        totalRequests: parseInt(myRequests.rows[0].count),
        pendingRequests: parseInt(myPending.rows[0].count),
        approvedRequests: parseInt(myApproved.rows[0].count),
        deliveredRequests: parseInt(myDelivered.rows[0].count),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getStats, getMyStats };

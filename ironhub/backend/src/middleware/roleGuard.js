/**
 * roleGuard(...roles)
 * Usage: router.get('/admin-only', auth, roleGuard('admin'), handler)
 */
const roleGuard = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. Required role(s): ${roles.join(', ')}`,
    });
  }
  next();
};

module.exports = roleGuard;

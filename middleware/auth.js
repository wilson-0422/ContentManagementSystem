const User = require('../models/User')

function attachUser(req, res, next) {
  if (req.session && req.session.userId) {
    const user = User.findById(req.session.userId)
    if (user) {
      req.user = user
    } else {
      req.session.destroy()
    }
  }
  next()
}

function requireAuth(req, res, next) {
  if (!req.user) {
    req.flash('error_msg', '请先登录')
    return res.redirect('/auth/login')
  }
  next()
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      req.flash('error_msg', '请先登录')
      return res.redirect('/auth/login')
    }
    if (!roles.includes(req.user.role)) {
      req.flash('error_msg', '您没有权限执行此操作')
      return res.redirect('/admin')
    }
    next()
  }
}

function requireAdmin(req, res, next) {
  return requireRole('admin')(req, res, next)
}

function requireEditorOrAdmin(req, res, next) {
  return requireRole('admin', 'editor')(req, res, next)
}

module.exports = {
  attachUser,
  requireAuth,
  requireRole,
  requireAdmin,
  requireEditorOrAdmin,
}

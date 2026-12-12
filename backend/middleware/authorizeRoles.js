const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // req.user est rempli par verifyToken
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).send({ success: false, message: 'Access denied' })
    }
    next()
  }
}

module.exports = { authorizeRoles }
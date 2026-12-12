const jwt = require('jsonwebtoken')

const verifyToken = (req, res, next) => {
  // En-tête attendu : Authorization: Bearer <token>
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).send({ success: false, message: 'No token provided' })
  }

  jwt.verify(token, process.env.SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ success: false, message: 'Invalid or expired token' })
    }
    req.user = decoded // contient iduser, name, role
    next()
  })
}

module.exports = { verifyToken }
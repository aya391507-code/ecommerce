const express = require('express')
const router = express.Router()
const User = require('../models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { verifyToken } = require('../middleware/verify-token')

// Créer un nouvel utilisateur
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstname, lastname } = req.body

    const user = await User.findOne({ email })
    if (user) return res.status(409).send({ success: false, message: 'User already exists' })

    const newUser = new User({ email, password, firstname, lastname })
    const createdUser = await newUser.save()

    res.status(201).send({ success: true, message: 'Account created successfully', user: createdUser })
  } catch (err) {
    res.status(400).send({ success: false, message: err.message })
  }
})

// Afficher la liste des utilisateurs
router.get('/', verifyToken, async (req, res) => {

  try {
    const users = await User.find().select('-password')
    res.status(200).send(users)
  } catch (err) {
    res.status(500).send({ success: false, message: err.message })
  }
})

// En tant qu'admin, activer ou désactiver un compte
router.get('/status/edit', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.query.email })
    if (!user) return res.status(404).send({ success: false, message: 'User not found' })

    user.isActive = !user.isActive
    await user.save()

    res.status(200).send({ success: true, user })
  } catch (err) {
    res.status(500).send({ success: false, message: err.message })
  }
})
// Se connecter
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).send({ success: false, message: 'All fields are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).send({ success: false, message: "Account doesn't exist" })
    }

    const isCorrectPassword = await bcrypt.compare(password, user.password)
    if (!isCorrectPassword) {
      return res.status(401).send({ success: false, message: 'Please verify your credentials' })
    }

    if (!user.isActive) {
      return res.status(403).send({ success: false, message: 'Your account is inactive, please contact your administrator' })
    }

    const token = jwt.sign(
      { iduser: user._id, name: user.firstname, role: user.role },
      process.env.SECRET,
      { expiresIn: '1h' }
    )

    // Ne pas renvoyer le mot de passe au client
    const { password: _, ...userData } = user.toObject()

    res.status(200).send({ success: true, user: userData, token })
  } catch (err) {
    res.status(500).send({ success: false, message: err.message })
  }
})
module.exports = router
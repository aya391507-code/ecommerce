const express = require('express')
const router = express.Router()
const User = require('../models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

// ============================================================
// créer un nouvel utilisateur
// ============================================================
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstname, lastname } = req.body

    const user = await User.findOne({ email })
    if (user)
      return res.status(409).send({ success: false, message: "User already exists" })

    // le mot de passe est haché par le hook pre('save') du modèle
    const newUser = new User({ email, password, firstname, lastname })
    const createdUser = await newUser.save()

    return res.status(201).send({
      success: true,
      message: "Account created successfully",
      user: createdUser
    })
  } catch (err) {
    console.log(err)
    res.status(400).send({ success: false, message: err.message })
  }
})

// ============================================================
// afficher la liste des utilisateurs
// ============================================================
router.get('/', async (req, res) => {
  try {
    const users = await User.find()
    res.status(200).json(users)
  } catch (error) {
    res.status(404).json({ message: error.message })
  }
})

// ============================================================
// activer / désactiver un compte (inverse la valeur de isActive)
// ex : GET /api/users/status/edit?email=ali.louati@gmail.com
// ============================================================
router.get('/status/edit', async (req, res) => {
  try {
    const email = req.query.email
    const user = await User.findOne({ email }).select('+isActive')
    if (!user)
      return res.status(404).send({ success: false, message: "User not found" })

    user.isActive = !user.isActive
    await user.save()
    res.status(200).send({ success: true, user })
  } catch (err) {
    return res.status(500).send({ success: false, message: err.message })
  }
})

// ============================================================
// se connecter
// ============================================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).send({ success: false, message: "All fields are required" })

    const user = await User.findOne({ email }).select('+password +isActive')
    if (!user)
      return res.status(404).send({ success: false, message: "Account doesn't exist" })

    const isCorrectPassword = await bcrypt.compare(password, user.password)
    if (!isCorrectPassword)
      return res.status(401).send({ success: false, message: "Please verify your credentials" })

    if (!user.isActive)
      return res.status(403).send({ success: false, message: "Your account is inactive, please contact your administrator" })

    const token = jwt.sign(
      { iduser: user._id, name: user.firstname, role: user.role },
      process.env.SECRET,
      { expiresIn: "1h" }
    )

    const userObj = user.toObject()
    delete userObj.password

    return res.status(200).send({ success: true, user: userObj, token })
  } catch (err) {
    return res.status(500).send({ success: false, message: err.message })
  }
})

module.exports = router
const express = require('express')
const router = express.Router()
const User = require('../models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const nodemailer = require('nodemailer')
const { verifyToken } = require('../middleware/verify-token')
const { uploadFile } = require('../middleware/uploadfile')
require('dotenv').config()

// Configuration de l'envoi d'e-mails
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
})

// Créer un nouvel utilisateur
router.post('/register', uploadFile.single('avatar'), async (req, res) => {
  try {
    const { email, password, firstname, lastname } = req.body
    const avatar = req.file?.filename

    const user = await User.findOne({ email })
    if (user) return res.status(409).send({ success: false, message: 'User already exists' })

    const newUser = new User({ email, password, firstname, lastname, avatar, isActive: false })
    const createdUser = await newUser.save()

    // Envoyer l'e-mail de confirmation de l'inscription
    const mailOptions = {
      from: `"Verify your email" <${process.env.MAIL_USER}>`,
      to: newUser.email,
      subject: 'Vérification de votre e-mail',
      html: `<h2>${newUser.firstname}! Thank you for registering on our website</h2>
             <h4>Please verify your email to proceed.</h4>
             <a href="http://${req.headers.host}/api/users/status/edit?email=${encodeURIComponent(newUser.email)}">Click here</a>`
    }

    transporter.sendMail(mailOptions, (error) => {
      if (error) console.log(error)
      else console.log('Verification email sent')
    })

    const { password: _, ...userData } = createdUser.toObject()
    res.status(201).send({ success: true, message: 'Account created successfully', user: userData })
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

// Activer ou désactiver un compte
router.get('/status/edit', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.query.email })
    if (!user) return res.status(404).send({ success: false, message: 'User not found' })

    user.isActive = !user.isActive
    await user.save()

    const { password: _, ...userData } = user.toObject()
    res.status(200).send({ success: true, user: userData })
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

    const { password: _, ...userData } = user.toObject()
    res.status(200).send({ success: true, user: userData, token })
  } catch (err) {
    res.status(500).send({ success: false, message: err.message })
  }
})

module.exports = router
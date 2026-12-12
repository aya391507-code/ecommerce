const multer = require('multer')
const fs = require('fs')

const storage = multer.diskStorage({
  // Dossier où enregistrer les images
  destination: (req, file, cb) => {
    fs.mkdirSync('./public/images', { recursive: true })
    cb(null, './public/images')
  },
  // Nom unique pour chaque fichier
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname.replace(/[^\w.-]/g, '_'))
  }
})

const uploadFile = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 Mo maximum
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')) // images seulement
})

module.exports = { uploadFile }
const express = require('express');
const router = express.Router();
const Article = require("../models/article")
const { uploadFile } = require('../middleware/uploadfile')
const { verifyToken } = require('../middleware/verify-token')
const { authorizeRoles } = require('../middleware/authorizeRoles')

// afficher la liste des articles.
router.get('/', verifyToken, authorizeRoles('user', 'admin', 'visiteur'), async (req, res) => {
  try {
    const articles = await Article.find({}, null, { sort: { '_id': -1 } }).populate("scategorieID").exec();
    res.status(200).json(articles);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// créer un nouvel article
router.post('/', verifyToken, uploadFile.single('imageart'), async (req, res) => {
  try {
    const article = new Article({
      ...req.body,
      imageart: req.file?.filename
    })
    await article.save()
    res.status(201).send(article)
  } catch (err) {
    res.status(400).send({ success: false, message: err.message })
  }
})

// NOUVEAU : liste des marques sans doublons
// (doit être placée AVANT la route '/:articleId', sinon "marques" serait pris pour un id)
router.get('/marques', async (req, res) => {
  try {
    const marques = await Article.distinct("marque");
    res.status(200).json(marques.sort());
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// NOUVEAU : chercher un article par sa référence
router.get('/ref/:reference', async (req, res) => {
  try {
    const art = await Article.findOne({ reference: req.params.reference }).populate("scategorieID").exec();
    if (!art) return res.status(404).json({ message: "Aucun article avec cette référence" });
    res.status(200).json(art);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// chercher un article
router.get('/:articleId', async (req, res) => {
  try {
    const art = await Article.findById(req.params.articleId);
    res.status(200).json(art);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// modifier un article
router.put('/:articleId', async (req, res) => {
  try {
    const art = await Article.findByIdAndUpdate(
      req.params.articleId,
      { $set: req.body },
      { new: true }
    );
    const articles = await Article.findById(art._id).populate("scategorieID").exec();
    res.status(200).json(articles);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// Supprimer un article
router.delete('/:articleId', async (req, res) => {
  const id = req.params.articleId;
  try {
    await Article.findByIdAndDelete(id);
    res.status(200).json({ message: "article deleted successfully." });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

module.exports = router;
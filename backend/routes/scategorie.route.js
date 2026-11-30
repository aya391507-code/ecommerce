const express = require('express');
const router = express.Router();

const SCategorie = require("../models/scategorie");

// afficher la liste des sous-catégories (avec la catégorie remplie)
router.get('/', async (req, res) => {
  try {
    const scat = await SCategorie.find({}, null, { sort: { '_id': -1 } })
      .populate("categorieID");
    res.status(200).json(scat);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// créer une nouvelle sous-catégorie
router.post('/', async (req, res) => {
  const { nomscategorie, imagescat, categorieID } = req.body;
  const newSCategorie = new SCategorie({
    nomscategorie: nomscategorie,
    imagescat: imagescat,
    categorieID: categorieID
  });

  try {
    await newSCategorie.save();
    res.status(200).json(newSCategorie);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// chercher une sous-catégorie
router.get('/:scategorieId', async (req, res) => {
  try {
    const scat = await SCategorie.findById(req.params.scategorieId);
    res.status(200).json(scat);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// modifier une sous-catégorie
router.put('/:scategorieId', async (req, res) => {
  try {
    const scat1 = await SCategorie.findByIdAndUpdate(
      req.params.scategorieId,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(scat1);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// supprimer une sous-catégorie
router.delete('/:scategorieId', async (req, res) => {
  try {
    const id = req.params.scategorieId;
    await SCategorie.findByIdAndDelete(id);
    res.json({ message: "sous categorie deleted successfully." });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

// chercher les sous-catégories d'une catégorie
router.get('/cat/:categorieID', async (req, res) => {
  try {
    const scat = await SCategorie.find({
      categorieID: req.params.categorieID
    }).exec();
    res.status(200).json(scat);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

module.exports = router;
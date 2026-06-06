const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');

router.get('/:slug', tagController.index);

module.exports = router;
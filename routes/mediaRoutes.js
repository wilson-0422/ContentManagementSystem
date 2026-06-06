const express = require('express')
const router = express.Router()
const mediaController = require('../controllers/mediaController')
const upload = require('../middleware/upload')
const { requireAuth } = require('../middleware/auth')

router.get('/', mediaController.list)
router.post(
  '/upload',
  requireAuth,
  upload.single('file'),
  mediaController.upload,
)
router.delete('/:id', requireAuth, mediaController.delete)

module.exports = router

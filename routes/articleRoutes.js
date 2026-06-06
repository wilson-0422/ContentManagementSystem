const express = require('express')
const router = express.Router()
const articleController = require('../controllers/articleController')
const { requireAuth } = require('../middleware/auth')
const upload = require('../middleware/upload')

router.get('/', articleController.index)
router.get('/article/:slug', articleController.show)
router.get('/articles/create', requireAuth, articleController.createForm)
router.post(
  '/articles',
  requireAuth,
  upload.single('featuredImage'),
  articleController.create,
)
router.get('/articles/:id/edit', requireAuth, articleController.editForm)
router.post(
  '/articles/:id',
  requireAuth,
  upload.single('featuredImage'),
  articleController.update,
)
router.post('/articles/:id/delete', requireAuth, articleController.delete)

module.exports = router

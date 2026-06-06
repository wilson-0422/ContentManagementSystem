const express = require('express')
const router = express.Router()
const adminController = require('../controllers/adminController')
const {
  requireAuth,
  requireAdmin,
  requireEditorOrAdmin,
} = require('../middleware/auth')
const upload = require('../middleware/upload')

router.get('/', requireAuth, adminController.dashboard)
router.get('/articles', requireAuth, adminController.articles)
router.get('/users', requireAdmin, adminController.users)
router.get('/categories', requireEditorOrAdmin, adminController.categories)
router.post('/categories', requireEditorOrAdmin, adminController.createCategory)
router.post(
  '/categories/:id',
  requireEditorOrAdmin,
  adminController.updateCategory,
)
router.post(
  '/categories/:id/delete',
  requireEditorOrAdmin,
  adminController.deleteCategory,
)
router.post('/tags', requireEditorOrAdmin, adminController.createTag)
router.post('/tags/:id', requireEditorOrAdmin, adminController.updateTag)
router.post('/tags/:id/delete', requireEditorOrAdmin, adminController.deleteTag)
router.post('/users/:id', requireAdmin, adminController.updateUser)
router.post('/users/:id/delete', requireAdmin, adminController.deleteUser)
router.get('/media', requireAuth, adminController.media)
router.post(
  '/media/upload',
  requireAuth,
  upload.single('file'),
  adminController.uploadMedia,
)
router.post('/media/:id/delete', requireAuth, adminController.deleteMedia)
router.get('/comments', requireAuth, adminController.comments)

module.exports = router

const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { requireAuth } = require('../middleware/auth');

router.post('/', commentController.create);
router.get('/', commentController.list);
router.post('/:id/approve', requireAuth, commentController.approve);
router.post('/:id/reject', requireAuth, commentController.reject);
router.post('/:id/delete', requireAuth, commentController.delete);

module.exports = router;
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');

router.get('/login', authController.loginForm);
router.post('/login', [
  body('username').trim().notEmpty().withMessage('请输入用户名'),
  body('password').notEmpty().withMessage('请输入密码')
], authController.login);

router.get('/register', authController.registerForm);
router.post('/register', [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('用户名需3-30个字符'),
  body('email').isEmail().withMessage('请输入有效的邮箱'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6个字符'),
  body('displayName').trim().notEmpty().withMessage('请输入显示名称')
], authController.register);

router.get('/logout', authController.logout);

module.exports = router;
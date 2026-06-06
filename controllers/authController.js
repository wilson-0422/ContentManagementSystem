const UserService = require('../services/userService')
const { validationResult } = require('express-validator')

exports.loginForm = (req, res) => {
  res.render('auth/login', { title: '登录' })
}

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      req.flash(
        'error_msg',
        errors
          .array()
          .map((e) => e.msg)
          .join(', '),
      )
      return res.redirect('/auth/login')
    }

    const { username, password } = req.body
    const user = await UserService.authenticate(username, password)

    if (!user) {
      req.flash('error_msg', '用户名或密码错误')
      return res.redirect('/auth/login')
    }

    req.session.userId = user.id
    req.flash('success_msg', '登录成功')

    if (user.role === 'admin' || user.role === 'editor') {
      return res.redirect('/admin')
    }
    res.redirect('/')
  } catch (err) {
    req.flash('error_msg', '登录失败: ' + err.message)
    res.redirect('/auth/login')
  }
}

exports.registerForm = (req, res) => {
  res.render('auth/register', { title: '注册' })
}

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      req.flash(
        'error_msg',
        errors
          .array()
          .map((e) => e.msg)
          .join(', '),
      )
      return res.redirect('/auth/register')
    }

    const { username, email, password, displayName } = req.body
    await UserService.createUser({
      username,
      email,
      password,
      displayName,
      role: 'author',
    })
    req.flash('success_msg', '注册成功，请登录')
    res.redirect('/auth/login')
  } catch (err) {
    req.flash('error_msg', '注册失败: ' + err.message)
    res.redirect('/auth/register')
  }
}

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/')
  })
}

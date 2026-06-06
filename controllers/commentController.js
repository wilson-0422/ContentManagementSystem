const Comment = require('../models/Comment')

exports.create = (req, res) => {
  try {
    const { articleId, authorName, authorEmail, content, parentId } = req.body

    if (!authorName || !content) {
      req.flash('error_msg', '请填写昵称和评论内容')
      return res.redirect('back')
    }

    Comment.create({
      articleId: parseInt(articleId),
      userId: req.user ? req.user.id : null,
      authorName,
      authorEmail,
      content,
      parentId: parentId ? parseInt(parentId) : null,
      ipAddress: req.ip,
    })

    req.flash('success_msg', '评论提交成功，等待审核')
    res.redirect('back')
  } catch (err) {
    req.flash('error_msg', '评论提交失败')
    res.redirect('back')
  }
}

exports.approve = (req, res) => {
  Comment.updateStatus(req.params.id, 'approved')
  res.json({ success: true })
}

exports.reject = (req, res) => {
  Comment.updateStatus(req.params.id, 'spam')
  res.json({ success: true })
}

exports.delete = (req, res) => {
  Comment.delete(req.params.id)
  res.json({ success: true })
}

exports.list = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const status = req.query.status
  const data = Comment.findAll({ status, page, limit: 20 })
  res.json(data)
}

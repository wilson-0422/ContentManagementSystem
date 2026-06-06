const ArticleService = require('../services/articleService')
const UserService = require('../services/userService')
const CategoryService = require('../services/categoryService')
const MediaService = require('../services/mediaService')
const Tag = require('../models/Tag')
const Comment = require('../models/Comment')

exports.dashboard = (req, res) => {
  const articleStats = ArticleService.getDashboardStats()
  const userCount = UserService.getUserCount()
  const categoryCount = CategoryService.getCategoryCount()
  const tagCount = Tag.getCount()
  const commentCount = Comment.getCount()
  const pendingCommentCount = Comment.getPendingCount()
  const mediaStats = MediaService.getMediaStats()
  const recentArticles = ArticleService.getRecentArticles(10)

  let authorStats = null
  if (req.user.role === 'author') {
    authorStats = ArticleService.getAuthorStats(req.user.id)
  }

  res.render('admin/dashboard', {
    title: '管理后台',
    articleStats,
    userCount,
    categoryCount,
    tagCount,
    commentCount,
    pendingCommentCount,
    mediaStats,
    recentArticles,
    authorStats,
  })
}

exports.articles = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const status = req.query.status
  const search = req.query.search

  let authorId = null
  if (req.user.role === 'author') {
    authorId = req.user.id
  }

  const {
    articles,
    total,
    page: currentPage,
    totalPages,
  } = ArticleService.getArticles({
    status,
    search,
    authorId,
    page,
    limit: 15,
  })

  const categories = CategoryService.getAllCategories()

  res.render('admin/articles', {
    title: '文章管理',
    articles,
    categories,
    currentPage,
    totalPages,
    total,
    currentStatus: status,
    search,
  })
}

exports.users = (req, res) => {
  const users = UserService.getAllUsers()
  res.render('admin/users', { title: '用户管理', users })
}

exports.categories = (req, res) => {
  const categories = CategoryService.getAllCategories()
  res.render('admin/categories', { title: '分类管理', categories })
}

exports.createCategory = async (req, res) => {
  try {
    const { name, description, parentId, sortOrder } = req.body
    await CategoryService.createCategory({
      name,
      description,
      parentId: parentId ? parseInt(parentId) : null,
      sortOrder: sortOrder ? parseInt(sortOrder) : 0,
    })
    req.flash('success_msg', '分类创建成功')
  } catch (err) {
    req.flash('error_msg', '创建失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.updateCategory = async (req, res) => {
  try {
    const { name, description, parentId, sortOrder } = req.body
    await CategoryService.updateCategory(parseInt(req.params.id), {
      name,
      description,
      parentId: parentId ? parseInt(parentId) : null,
      sortOrder: sortOrder ? parseInt(sortOrder) : 0,
    })
    req.flash('success_msg', '分类更新成功')
  } catch (err) {
    req.flash('error_msg', '更新失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.deleteCategory = (req, res) => {
  try {
    CategoryService.deleteCategory(req.params.id)
    req.flash('success_msg', '分类删除成功')
  } catch (err) {
    req.flash('error_msg', '删除失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.createTag = async (req, res) => {
  try {
    const { name } = req.body
    const slugify = require('slugify')
    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' })
    Tag.create({ name, slug })
    req.flash('success_msg', '标签创建成功')
  } catch (err) {
    req.flash('error_msg', '创建失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.updateTag = async (req, res) => {
  try {
    const { name } = req.body
    const slugify = require('slugify')
    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' })
    Tag.update(parseInt(req.params.id), { name, slug })
    req.flash('success_msg', '标签更新成功')
  } catch (err) {
    req.flash('error_msg', '更新失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.deleteTag = (req, res) => {
  try {
    Tag.delete(req.params.id)
    req.flash('success_msg', '标签删除成功')
  } catch (err) {
    req.flash('error_msg', '删除失败: ' + err.message)
  }
  res.redirect('/admin/categories')
}

exports.updateUser = async (req, res) => {
  try {
    const { email, displayName, role, bio, isActive } = req.body
    UserService.updateUser(parseInt(req.params.id), {
      email,
      displayName,
      role,
      bio,
      isActive: isActive ? 1 : 0,
    })
    req.flash('success_msg', '用户更新成功')
  } catch (err) {
    req.flash('error_msg', '更新失败: ' + err.message)
  }
  res.redirect('/admin/users')
}

exports.deleteUser = (req, res) => {
  try {
    if (req.user.id === parseInt(req.params.id)) {
      req.flash('error_msg', '不能删除自己')
      return res.redirect('/admin/users')
    }
    UserService.deleteUser(req.params.id)
    req.flash('success_msg', '用户删除成功')
  } catch (err) {
    req.flash('error_msg', '删除失败: ' + err.message)
  }
  res.redirect('/admin/users')
}

exports.media = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const data = MediaService.getMediaList({ page, limit: 24 })
  res.render('admin/media', {
    title: '媒体库',
    media: data.media,
    currentPage: data.page,
    totalPages: data.totalPages,
    total: data.total,
  })
}

exports.uploadMedia = (req, res) => {
  if (!req.file) {
    req.flash('error_msg', '请选择文件')
    return res.redirect('/admin/media')
  }

  MediaService.createMedia(req.file, req.user.id)
  req.flash('success_msg', '文件上传成功')
  res.redirect('/admin/media')
}

exports.deleteMedia = (req, res) => {
  try {
    MediaService.deleteMedia(req.params.id)
    req.flash('success_msg', '文件删除成功')
  } catch (err) {
    req.flash('error_msg', '删除失败: ' + err.message)
  }
  res.redirect('/admin/media')
}

exports.comments = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const status = req.query.status
  const {
    comments,
    total,
    page: currentPage,
    totalPages,
  } = Comment.findAll({ status, page, limit: 20 })

  res.render('admin/dashboard', {
    title: '评论管理',
    comments,
    currentPage,
    totalPages,
    total,
    currentStatus: status,
  })
}

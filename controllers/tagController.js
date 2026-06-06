const Tag = require('../models/Tag')
const ArticleService = require('../services/articleService')
const CategoryService = require('../services/categoryService')

exports.index = (req, res) => {
  const slug = req.params.slug
  const tag = Tag.findBySlug(slug)
  if (!tag) {
    req.flash('error_msg', '标签不存在')
    return res.redirect('/')
  }

  const page = parseInt(req.query.page) || 1
  const {
    articles,
    total,
    page: currentPage,
    totalPages,
  } = ArticleService.getArticles({
    status: 'published',
    tagId: tag.id,
    page,
    limit: 10,
  })

  const categories = CategoryService.getAllCategories()

  res.render('articles/index', {
    title: '标签: ' + tag.name,
    articles,
    categories,
    recentArticles: ArticleService.getRecentArticles(5),
    currentPage,
    totalPages,
    total,
    currentCategory: null,
    currentTag: slug,
    search: null,
  })
}

const CategoryService = require('../services/categoryService')
const ArticleService = require('../services/articleService')

exports.index = (req, res) => {
  const slug = req.params.slug
  const category = CategoryService.getCategoryBySlug(slug)
  if (!category) {
    req.flash('error_msg', '分类不存在')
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
    categoryId: category.id,
    page,
    limit: 10,
  })

  const categories = CategoryService.getAllCategories()

  res.render('articles/index', {
    title: category.name,
    articles,
    categories,
    recentArticles: ArticleService.getRecentArticles(5),
    currentPage,
    totalPages,
    total,
    currentCategory: slug,
    currentTag: null,
    search: null,
  })
}

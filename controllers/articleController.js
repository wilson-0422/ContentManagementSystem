const ArticleService = require('../services/articleService')
const CategoryService = require('../services/categoryService')
const Tag = require('../models/Tag')
const Comment = require('../models/Comment')

exports.index = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const { category, tag, search } = req.query

  let categoryId = null
  if (category) {
    const cat = CategoryService.getCategoryBySlug(category)
    if (cat) categoryId = cat.id
  }

  let tagId = null
  if (tag) {
    const t = Tag.findBySlug(tag)
    if (t) tagId = t.id
  }

  const {
    articles,
    total,
    page: currentPage,
    totalPages,
  } = ArticleService.getArticles({
    status: 'published',
    categoryId,
    tagId,
    search,
    page,
    limit: 10,
  })

  const categories = CategoryService.getAllCategories()
  const recentArticles = ArticleService.getRecentArticles(5)

  res.render('articles/index', {
    title: '文章列表',
    articles,
    categories,
    recentArticles,
    currentPage,
    totalPages,
    total,
    currentCategory: category,
    currentTag: tag,
    search,
  })
}

exports.show = (req, res) => {
  const article = ArticleService.getArticleBySlug(req.params.slug)
  if (!article) {
    req.flash('error_msg', '文章不存在')
    return res.redirect('/')
  }

  const comments = Comment.findByArticleId(article.id)
  const relatedArticles = ArticleService.getArticles({
    status: 'published',
    categoryId: article.category_id,
    limit: 5,
  })
    .articles.filter((a) => a.id !== article.id)
    .slice(0, 3)

  res.render('articles/show', {
    title: article.meta_title || article.title,
    article,
    comments,
    relatedArticles,
    metaDescription: article.meta_description,
    metaKeywords: article.meta_keywords,
  })
}

exports.createForm = (req, res) => {
  const categories = CategoryService.getAllCategories()
  const tags = Tag.findAll()
  res.render('articles/create', { title: '创建文章', categories, tags })
}

exports.create = async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      categoryId,
      status,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagIds,
    } = req.body
    const featuredImage = req.file ? '/uploads/' + req.file.filename : null
    const tagIdArray = tagIds
      ? Array.isArray(tagIds)
        ? tagIds.map(Number)
        : [Number(tagIds)]
      : []

    await ArticleService.createArticle({
      title,
      content,
      excerpt,
      featuredImage,
      status: status || 'draft',
      categoryId: categoryId ? parseInt(categoryId) : null,
      authorId: req.user.id,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagIds: tagIdArray,
    })

    req.flash('success_msg', '文章创建成功')
    res.redirect('/admin/articles')
  } catch (err) {
    req.flash('error_msg', '创建失败: ' + err.message)
    res.redirect('/articles/create')
  }
}

exports.editForm = (req, res) => {
  const article = ArticleService.getArticleById(req.params.id)
  if (!article) {
    req.flash('error_msg', '文章不存在')
    return res.redirect('/admin/articles')
  }

  if (req.user.role !== 'admin' && article.author_id !== req.user.id) {
    req.flash('error_msg', '您只能编辑自己的文章')
    return res.redirect('/admin/articles')
  }

  const categories = CategoryService.getAllCategories()
  const tags = Tag.findAll()

  res.render('articles/edit', {
    title: '编辑文章',
    article,
    categories,
    tags,
  })
}

exports.update = async (req, res) => {
  try {
    const article = ArticleService.getArticleById(req.params.id)
    if (!article) {
      req.flash('error_msg', '文章不存在')
      return res.redirect('/admin/articles')
    }

    if (req.user.role !== 'admin' && article.author_id !== req.user.id) {
      req.flash('error_msg', '您只能编辑自己的文章')
      return res.redirect('/admin/articles')
    }

    const {
      title,
      content,
      excerpt,
      categoryId,
      status,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagIds,
    } = req.body
    const featuredImage = req.file
      ? '/uploads/' + req.file.filename
      : article.featured_image
    const tagIdArray = tagIds
      ? Array.isArray(tagIds)
        ? tagIds.map(Number)
        : [Number(tagIds)]
      : []

    await ArticleService.updateArticle(parseInt(req.params.id), {
      title,
      content,
      excerpt,
      featuredImage,
      status,
      categoryId: categoryId ? parseInt(categoryId) : null,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagIds: tagIdArray,
    })

    req.flash('success_msg', '文章更新成功')
    res.redirect('/admin/articles')
  } catch (err) {
    req.flash('error_msg', '更新失败: ' + err.message)
    res.redirect('/articles/' + req.params.id + '/edit')
  }
}

exports.delete = (req, res) => {
  try {
    const article = ArticleService.getArticleById(req.params.id)
    if (!article) {
      req.flash('error_msg', '文章不存在')
      return res.redirect('/admin/articles')
    }

    if (req.user.role !== 'admin' && article.author_id !== req.user.id) {
      req.flash('error_msg', '您只能删除自己的文章')
      return res.redirect('/admin/articles')
    }

    ArticleService.deleteArticle(req.params.id)
    req.flash('success_msg', '文章删除成功')
    res.redirect('/admin/articles')
  } catch (err) {
    req.flash('error_msg', '删除失败: ' + err.message)
    res.redirect('/admin/articles')
  }
}

const Article = require('../models/Article')
const slugify = require('slugify')

class ArticleService {
  static getArticles({
    status,
    categoryId,
    tagId,
    authorId,
    search,
    page = 1,
    limit = 10,
  }) {
    return Article.findAll({
      status,
      categoryId,
      tagId,
      authorId,
      search,
      page,
      limit,
    })
  }

  static getArticleBySlug(slug) {
    const article = Article.findBySlug(slug)
    if (article) {
      Article.incrementViews(article.id)
    }
    return article
  }

  static getArticleById(id) {
    return Article.findById(id)
  }

  static createArticle(data) {
    const slug =
      slugify(data.title, { lower: true, strict: true, locale: 'zh' }) ||
      'article-' + Date.now()
    return Article.create({ ...data, slug })
  }

  static updateArticle(id, data) {
    const slug =
      slugify(data.title, { lower: true, strict: true, locale: 'zh' }) ||
      'article-' + Date.now()
    return Article.update(id, { ...data, slug })
  }

  static deleteArticle(id) {
    return Article.delete(id)
  }

  static getRecentArticles(limit) {
    return Article.getRecent(limit)
  }

  static getPopularArticles(limit) {
    return Article.getPopular(limit)
  }

  static getFeaturedArticles(limit) {
    return Article.getFeatured(limit)
  }

  static getDashboardStats() {
    return {
      totalArticles: Article.getTotalCount(),
      publishedArticles: Article.getPublishedCount(),
      draftArticles: Article.getDraftCount(),
    }
  }

  static getAuthorStats(authorId) {
    return Article.getStatsByAuthor(authorId)
  }
}

module.exports = ArticleService

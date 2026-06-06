const Category = require('../models/Category')
const slugify = require('slugify')

class CategoryService {
  static getAllCategories() {
    return Category.findAll()
  }

  static getCategoryById(id) {
    return Category.findById(id)
  }

  static getCategoryBySlug(slug) {
    return Category.findBySlug(slug)
  }

  static createCategory({ name, description, parentId, sortOrder }) {
    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' })
    return Category.create({ name, slug, description, parentId, sortOrder })
  }

  static updateCategory(id, { name, description, parentId, sortOrder }) {
    const slug = slugify(name, { lower: true, strict: true, locale: 'zh' })
    return Category.update(id, { name, slug, description, parentId, sortOrder })
  }

  static deleteCategory(id) {
    return Category.delete(id)
  }

  static getCategoryCount() {
    return Category.getCount()
  }
}

module.exports = CategoryService

const { db } = require('../config/database')

class Category {
  static findAll() {
    return db
      .prepare(
        `
      SELECT c.*, p.name as parent_name, (SELECT COUNT(*) FROM articles WHERE category_id = c.id) as article_count
      FROM categories c
      LEFT JOIN categories p ON c.parent_id = p.id
      ORDER BY c.sort_order, c.name
    `,
      )
      .all()
  }

  static findById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id)
  }

  static findBySlug(slug) {
    return db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug)
  }

  static create({ name, slug, description, parentId, sortOrder }) {
    return db
      .prepare(
        'INSERT INTO categories (name, slug, description, parent_id, sort_order) VALUES (?, ?, ?, ?, ?)',
      )
      .run(name, slug, description || null, parentId || null, sortOrder || 0)
  }

  static update(id, { name, slug, description, parentId, sortOrder }) {
    return db
      .prepare(
        'UPDATE categories SET name = ?, slug = ?, description = ?, parent_id = ?, sort_order = ? WHERE id = ?',
      )
      .run(
        name,
        slug,
        description || null,
        parentId || null,
        sortOrder || 0,
        id,
      )
  }

  static delete(id) {
    db.prepare(
      'UPDATE articles SET category_id = NULL WHERE category_id = ?',
    ).run(id)
    db.prepare(
      'UPDATE categories SET parent_id = NULL WHERE parent_id = ?',
    ).run(id)
    return db.prepare('DELETE FROM categories WHERE id = ?').run(id)
  }

  static getCount() {
    return db.prepare('SELECT COUNT(*) as count FROM categories').get().count
  }
}

module.exports = Category

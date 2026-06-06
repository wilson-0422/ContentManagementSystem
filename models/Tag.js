const { db } = require('../config/database')

class Tag {
  static findAll() {
    return db
      .prepare(
        `
      SELECT t.*, (SELECT COUNT(*) FROM article_tags WHERE tag_id = t.id) as article_count
      FROM tags t ORDER BY t.name
    `,
      )
      .all()
  }

  static findById(id) {
    return db.prepare('SELECT * FROM tags WHERE id = ?').get(id)
  }

  static findBySlug(slug) {
    return db.prepare('SELECT * FROM tags WHERE slug = ?').get(slug)
  }

  static create({ name, slug }) {
    return db
      .prepare('INSERT INTO tags (name, slug) VALUES (?, ?)')
      .run(name, slug)
  }

  static update(id, { name, slug }) {
    return db
      .prepare('UPDATE tags SET name = ?, slug = ? WHERE id = ?')
      .run(name, slug, id)
  }

  static delete(id) {
    db.prepare('DELETE FROM article_tags WHERE tag_id = ?').run(id)
    return db.prepare('DELETE FROM tags WHERE id = ?').run(id)
  }

  static getCount() {
    return db.prepare('SELECT COUNT(*) as count FROM tags').get().count
  }

  static findOrCreate(name, slug) {
    let tag = db.prepare('SELECT * FROM tags WHERE slug = ?').get(slug)
    if (!tag) {
      db.prepare('INSERT INTO tags (name, slug) VALUES (?, ?)').run(name, slug)
      tag = db.prepare('SELECT * FROM tags WHERE slug = ?').get(slug)
    }
    return tag
  }
}

module.exports = Tag

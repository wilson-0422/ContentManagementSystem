const { db } = require('../config/database')

class Media {
  static findAll({ page = 1, limit = 20, search }) {
    let query =
      'SELECT m.*, u.username as uploader_name FROM media m LEFT JOIN users u ON m.uploaded_by = u.id WHERE 1=1'
    const params = []

    if (search) {
      query += ' AND (m.original_name LIKE ? OR m.alt_text LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    const countQuery = query.replace(
      /SELECT.*?FROM/,
      'SELECT COUNT(*) as total FROM',
    )
    const { total } = db.prepare(countQuery).get(...params)

    query += ' ORDER BY m.created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, (page - 1) * limit)

    const media = db.prepare(query).all(...params)
    return { media, total, page, limit, totalPages: Math.ceil(total / limit) }
  }

  static findById(id) {
    return db.prepare('SELECT * FROM media WHERE id = ?').get(id)
  }

  static create({
    filename,
    originalName,
    mimeType,
    size,
    path,
    altText,
    uploadedBy,
  }) {
    return db
      .prepare(
        'INSERT INTO media (filename, original_name, mime_type, size, path, alt_text, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        filename,
        originalName,
        mimeType,
        size,
        path,
        altText || null,
        uploadedBy || null,
      )
  }

  static delete(id) {
    return db.prepare('DELETE FROM media WHERE id = ?').run(id)
  }

  static getCount() {
    return db.prepare('SELECT COUNT(*) as count FROM media').get().count
  }

  static getTotalSize() {
    return db.prepare('SELECT COALESCE(SUM(size), 0) as total FROM media').get()
      .total
  }
}

module.exports = Media

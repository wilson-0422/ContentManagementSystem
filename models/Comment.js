const { db } = require('../config/database');

class Comment {
  static findByArticleId(articleId) {
    return db.prepare(`
      SELECT c.*, u.username as user_name, u.avatar
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.article_id = ? AND c.status = 'approved'
      ORDER BY c.created_at ASC
    `).all(articleId);
  }

  static findAll({ status, page = 1, limit = 20 }) {
    let query = `
      SELECT c.*, a.title as article_title, u.username as user_name
      FROM comments c
      LEFT JOIN articles a ON c.article_id = a.id
      LEFT JOIN users u ON c.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    const countQuery = query.replace(/SELECT.*?FROM/, 'SELECT COUNT(*) as total FROM');
    const { total } = db.prepare(countQuery).get(...params);

    query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const comments = db.prepare(query).all(...params);
    return { comments, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static findById(id) {
    return db.prepare(`
      SELECT c.*, a.title as article_title
      FROM comments c
      LEFT JOIN articles a ON c.article_id = a.id
      WHERE c.id = ?
    `).get(id);
  }

  static create({ articleId, userId, authorName, authorEmail, content, parentId, ipAddress }) {
    return db.prepare(
      'INSERT INTO comments (article_id, user_id, author_name, author_email, content, parent_id, ip_address, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(articleId, userId || null, authorName, authorEmail || null, content, parentId || null, ipAddress, 'pending');
  }

  static updateStatus(id, status) {
    return db.prepare('UPDATE comments SET status = ? WHERE id = ?').run(status, id);
  }

  static delete(id) {
    db.prepare('DELETE FROM comments WHERE id = ?').run(id);
  }

  static getCount() {
    return db.prepare('SELECT COUNT(*) as count FROM comments').get().count;
  }

  static getPendingCount() {
    return db.prepare("SELECT COUNT(*) as count FROM comments WHERE status = 'pending'").get().count;
  }

  static getApprovedCount() {
    return db.prepare("SELECT COUNT(*) as count FROM comments WHERE status = 'approved'").get().count;
  }

  static getByArticle(articleId) {
    return db.prepare('SELECT COUNT(*) as count FROM comments WHERE article_id = ? AND status = ?').get(articleId, 'approved').count;
  }
}

module.exports = Comment;
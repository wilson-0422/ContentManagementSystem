const { db } = require('../config/database')

class Article {
  static findAll({
    status,
    categoryId,
    tagId,
    authorId,
    search,
    page = 1,
    limit = 10,
  }) {
    let query = `
      SELECT a.*, u.username as author_name, u.display_name as author_display, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE 1=1
    `
    const params = []

    if (status) {
      query += ' AND a.status = ?'
      params.push(status)
    }
    if (categoryId) {
      query += ' AND a.category_id = ?'
      params.push(categoryId)
    }
    if (authorId) {
      query += ' AND a.author_id = ?'
      params.push(authorId)
    }
    if (search) {
      query += ' AND (a.title LIKE ? OR a.content LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }
    if (tagId) {
      query +=
        ' AND a.id IN (SELECT article_id FROM article_tags WHERE tag_id = ?)'
      params.push(tagId)
    }

    const countQuery = query.replace(
      /SELECT.*?FROM/,
      'SELECT COUNT(*) as total FROM',
    )
    const { total } = db.prepare(countQuery).get(...params)

    query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, (page - 1) * limit)

    const articles = db.prepare(query).all(...params)

    return {
      articles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  static findBySlug(slug) {
    const article = db
      .prepare(
        `
      SELECT a.*, u.username as author_name, u.display_name as author_display, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.slug = ?
    `,
      )
      .get(slug)

    if (article) {
      article.tags = db
        .prepare(
          `
        SELECT t.* FROM tags t
        JOIN article_tags at ON t.id = at.tag_id
        WHERE at.article_id = ?
      `,
        )
        .all(article.id)
    }

    return article
  }

  static findById(id) {
    const article = db
      .prepare(
        `
      SELECT a.*, u.username as author_name, u.display_name as author_display, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `,
      )
      .get(id)

    if (article) {
      article.tags = db
        .prepare(
          `
        SELECT t.* FROM tags t
        JOIN article_tags at ON t.id = at.tag_id
        WHERE at.article_id = ?
      `,
        )
        .all(article.id)
    }

    return article
  }

  static create({
    title,
    slug,
    content,
    excerpt,
    featuredImage,
    status,
    categoryId,
    authorId,
    metaTitle,
    metaDescription,
    metaKeywords,
    tagIds,
  }) {
    const result = db
      .prepare(
        `
      INSERT INTO articles (title, slug, content, excerpt, featured_image, status, category_id, author_id, meta_title, meta_description, meta_keywords, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        title,
        slug,
        content,
        excerpt || null,
        featuredImage || null,
        status,
        categoryId || null,
        authorId,
        metaTitle || null,
        metaDescription || null,
        metaKeywords || null,
        status === 'published' ? new Date().toISOString() : null,
      )

    if (tagIds && tagIds.length > 0) {
      const insertTag = db.prepare(
        'INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)',
      )
      for (const tagId of tagIds) {
        insertTag.run(result.lastInsertRowid, tagId)
      }
    }

    return result.lastInsertRowid
  }

  static update(
    id,
    {
      title,
      slug,
      content,
      excerpt,
      featuredImage,
      status,
      categoryId,
      metaTitle,
      metaDescription,
      metaKeywords,
      tagIds,
    },
  ) {
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(id)
    const publishedAt =
      status === 'published' && article.status !== 'published'
        ? new Date().toISOString()
        : article.published_at

    db.prepare(
      `
      UPDATE articles SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, status = ?, category_id = ?, meta_title = ?, meta_description = ?, meta_keywords = ?, published_at = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    ).run(
      title,
      slug,
      content,
      excerpt || null,
      featuredImage || null,
      status,
      categoryId || null,
      metaTitle || null,
      metaDescription || null,
      metaKeywords || null,
      publishedAt,
      id,
    )

    db.prepare('DELETE FROM article_tags WHERE article_id = ?').run(id)
    if (tagIds && tagIds.length > 0) {
      const insertTag = db.prepare(
        'INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)',
      )
      for (const tagId of tagIds) {
        insertTag.run(id, tagId)
      }
    }
  }

  static delete(id) {
    db.prepare('DELETE FROM articles WHERE id = ?').run(id)
  }

  static incrementViews(id) {
    db.prepare('UPDATE articles SET views = views + 1 WHERE id = ?').run(id)
  }

  static getRecent(limit = 5) {
    return db
      .prepare(
        `
      SELECT a.*, u.username as author_name, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published'
      ORDER BY a.published_at DESC LIMIT ?
    `,
      )
      .all(limit)
  }

  static getPopular(limit = 5) {
    return db
      .prepare(
        `
      SELECT a.*, u.username as author_name, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published'
      ORDER BY a.views DESC LIMIT ?
    `,
      )
      .all(limit)
  }

  static getFeatured(limit = 5) {
    return db
      .prepare(
        `
      SELECT a.*, u.username as author_name, c.name as category_name, c.slug as category_slug
      FROM articles a
      LEFT JOIN users u ON a.author_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published' AND a.is_featured = 1
      ORDER BY a.published_at DESC LIMIT ?
    `,
      )
      .all(limit)
  }

  static getTotalCount() {
    return db.prepare('SELECT COUNT(*) as count FROM articles').get().count
  }

  static getPublishedCount() {
    return db
      .prepare(
        "SELECT COUNT(*) as count FROM articles WHERE status = 'published'",
      )
      .get().count
  }

  static getDraftCount() {
    return db
      .prepare("SELECT COUNT(*) as count FROM articles WHERE status = 'draft'")
      .get().count
  }

  static getStatsByAuthor(authorId) {
    const total = db
      .prepare('SELECT COUNT(*) as count FROM articles WHERE author_id = ?')
      .get(authorId).count
    const published = db
      .prepare(
        "SELECT COUNT(*) as count FROM articles WHERE author_id = ? AND status = 'published'",
      )
      .get(authorId).count
    const draft = db
      .prepare(
        "SELECT COUNT(*) as count FROM articles WHERE author_id = ? AND status = 'draft'",
      )
      .get(authorId).count
    return { total, published, draft }
  }
}

module.exports = Article

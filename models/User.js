const { db } = require('../config/database')
const bcrypt = require('bcryptjs')

class User {
  static findAll() {
    return db
      .prepare(
        'SELECT id, username, email, display_name, role, avatar, bio, is_active, created_at FROM users ORDER BY created_at DESC',
      )
      .all()
  }

  static findById(id) {
    return db
      .prepare(
        'SELECT id, username, email, display_name, role, avatar, bio, is_active, created_at FROM users WHERE id = ?',
      )
      .get(id)
  }

  static findByUsername(username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  }

  static findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  }

  static async create({ username, email, password, displayName, role }) {
    const hashedPassword = await bcrypt.hash(password, 10)
    return db
      .prepare(
        'INSERT INTO users (username, email, password, display_name, role) VALUES (?, ?, ?, ?, ?)',
      )
      .run(
        username,
        email,
        hashedPassword,
        displayName || username,
        role || 'author',
      )
  }

  static update(id, { email, displayName, role, bio, avatar, isActive }) {
    return db
      .prepare(
        `
      UPDATE users SET email = ?, display_name = ?, role = ?, bio = ?, avatar = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
      )
      .run(
        email,
        displayName,
        role,
        bio || null,
        avatar || null,
        isActive !== undefined ? isActive : 1,
        id,
      )
  }

  static async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    return db
      .prepare(
        'UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      )
      .run(hashedPassword, id)
  }

  static delete(id) {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id)
  }

  static async verifyPassword(inputPassword, hashedPassword) {
    return bcrypt.compare(inputPassword, hashedPassword)
  }

  static getCount() {
    return db.prepare('SELECT COUNT(*) as count FROM users').get().count
  }
}

module.exports = User

const User = require('../models/User');

class UserService {
  static getAllUsers() {
    return User.findAll();
  }

  static getUserById(id) {
    return User.findById(id);
  }

  static getUserByUsername(username) {
    return User.findByUsername(username);
  }

  static getUserByEmail(email) {
    return User.findByEmail(email);
  }

  static async createUser({ username, email, password, displayName, role }) {
    const existingUser = User.findByUsername(username) || User.findByEmail(email);
    if (existingUser) {
      throw new Error('用户名或邮箱已存在');
    }
    return User.create({ username, email, password, displayName, role });
  }

  static updateUser(id, data) {
    return User.update(id, data);
  }

  static async updatePassword(id, newPassword) {
    return User.updatePassword(id, newPassword);
  }

  static deleteUser(id) {
    return User.delete(id);
  }

  static async authenticate(username, password) {
    const user = User.findByUsername(username);
    if (!user) return null;
    if (!user.is_active) return null;
    const valid = await User.verifyPassword(password, user.password);
    if (!valid) return null;
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  static getUserCount() {
    return User.getCount();
  }
}

module.exports = UserService;
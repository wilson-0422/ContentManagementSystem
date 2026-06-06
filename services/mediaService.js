const Media = require('../models/Media')
const fs = require('fs')
const path = require('path')

class MediaService {
  static getMediaList({ page, limit, search }) {
    return Media.findAll({ page, limit, search })
  }

  static getMediaById(id) {
    return Media.findById(id)
  }

  static createMedia(file, userId) {
    const relativePath =
      '/' +
      path.relative(
        path.join(__dirname, '..'),
        path.join(file.destination, file.filename),
      )

    return Media.create({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: relativePath,
      altText: file.originalname,
      uploadedBy: userId,
    })
  }

  static deleteMedia(id) {
    const media = Media.findById(id)
    if (media) {
      const filePath = path.join(__dirname, '..', media.path)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
    }
    return Media.delete(id)
  }

  static getMediaStats() {
    return {
      count: Media.getCount(),
      totalSize: Media.getTotalSize(),
    }
  }
}

module.exports = MediaService

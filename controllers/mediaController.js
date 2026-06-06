const MediaService = require('../services/mediaService')

exports.upload = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: '请选择文件' })
  }

  const media = MediaService.createMedia(
    req.file,
    req.user ? req.user.id : null,
  )
  res.json({
    success: true,
    media: {
      id: media.lastInsertRowid,
      original_name: req.file.originalname,
      path: '/uploads/' + req.file.filename,
    },
  })
}

exports.list = (req, res) => {
  const page = parseInt(req.query.page) || 1
  const search = req.query.search
  const data = MediaService.getMediaList({ page, limit: 24, search })
  res.json(data)
}

exports.delete = (req, res) => {
  try {
    MediaService.deleteMedia(req.params.id)
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

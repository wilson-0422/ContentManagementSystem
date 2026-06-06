function notFoundHandler(req, res) {
  res.status(404)
  if (req.accepts('html')) {
    res.render('errors/404', { title: '页面未找到', currentPath: req.path })
  } else {
    res.json({ error: 'Not Found' })
  }
}

function errorHandler(err, req, res, _next) {
  console.error('Error:', err.message)
  console.error(err.stack)

  const statusCode = err.statusCode || 500
  const message =
    process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message

  res.status(statusCode)
  if (req.accepts('html')) {
    res.render('errors/error', {
      title: '服务器错误',
      statusCode,
      message,
      error: process.env.NODE_ENV === 'production' ? {} : err,
    })
  } else {
    res.json({ error: message })
  }
}

module.exports = { notFoundHandler, errorHandler }

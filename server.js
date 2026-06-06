const express = require('express')
const session = require('express-session')
const flash = require('connect-flash')
const path = require('path')
const { initializeDatabase } = require('./config/database')
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler')
const { attachUser } = require('./middleware/auth')

const articleRoutes = require('./routes/articleRoutes')
const authRoutes = require('./routes/authRoutes')
const categoryRoutes = require('./routes/categoryRoutes')
const tagRoutes = require('./routes/tagRoutes')
const mediaRoutes = require('./routes/mediaRoutes')
const commentRoutes = require('./routes/commentRoutes')
const adminRoutes = require('./routes/adminRoutes')

const app = express()
const PORT = process.env.PORT || 3000

initializeDatabase()

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.static(path.join(__dirname, 'public')))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'cms-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
    },
  }),
)

app.use(flash())
app.use(attachUser)

app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg')
  res.locals.error_msg = req.flash('error_msg')
  res.locals.error = req.flash('error')
  res.locals.currentUser = req.user || null
  res.locals.currentPath = req.path
  next()
})

app.use('/', articleRoutes)
app.use('/auth', authRoutes)
app.use('/categories', categoryRoutes)
app.use('/tags', tagRoutes)
app.use('/media', mediaRoutes)
app.use('/comments', commentRoutes)
app.use('/admin', adminRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`CMS 服务器已启动: http://localhost:${PORT}`)
})

module.exports = app

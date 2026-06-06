const { db, initializeDatabase } = require('./config/database')
const bcrypt = require('bcryptjs')
const slugify = require('slugify')

async function seed() {
  console.log('开始初始化数据库...')
  initializeDatabase()

  console.log('清空现有数据...')
  db.exec('DELETE FROM article_tags')
  db.exec('DELETE FROM comments')
  db.exec('DELETE FROM articles')
  db.exec('DELETE FROM tags')
  db.exec('DELETE FROM categories')
  db.exec('DELETE FROM media')
  db.exec('DELETE FROM users')
  db.exec('DELETE FROM sqlite_sequence')

  console.log('创建用户...')
  const adminPassword = await bcrypt.hash('admin123', 10)
  const editorPassword = await bcrypt.hash('editor123', 10)
  const authorPassword = await bcrypt.hash('author123', 10)

  db.prepare(
    'INSERT INTO users (username, email, password, display_name, role, bio) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    'admin',
    'admin@cms.com',
    adminPassword,
    '系统管理员',
    'admin',
    '系统管理员，拥有所有权限',
  )
  db.prepare(
    'INSERT INTO users (username, email, password, display_name, role, bio) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    'editor',
    'editor@cms.com',
    editorPassword,
    '内容编辑',
    'editor',
    '内容编辑，负责文章审核和发布',
  )
  db.prepare(
    'INSERT INTO users (username, email, password, display_name, role, bio) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(
    'author',
    'author@cms.com',
    authorPassword,
    '作者张三',
    'author',
    '文章作者，热爱写作',
  )

  console.log('创建分类...')
  const categories = [
    { name: '技术', slug: 'tech', description: '技术相关文章' },
    { name: '设计', slug: 'design', description: '设计相关文章' },
    { name: '产品', slug: 'product', description: '产品相关文章' },
    { name: '教程', slug: 'tutorial', description: '教程和指南' },
    { name: '资讯', slug: 'news', description: '行业资讯' },
  ]

  const insertCategory = db.prepare(
    'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
  )
  categories.forEach((cat) =>
    insertCategory.run(cat.name, cat.slug, cat.description),
  )

  console.log('创建标签...')
  const tags = [
    'JavaScript',
    'Node.js',
    'React',
    'Vue',
    'CSS',
    'Python',
    'SQL',
    'Docker',
    'Git',
    'TypeScript',
    '前端',
    '后端',
    '全栈',
    'AI',
    'DevOps',
  ]

  const insertTag = db.prepare('INSERT INTO tags (name, slug) VALUES (?, ?)')
  tags.forEach((tag, index) => {
    let slug = slugify(tag, { lower: true, strict: true, locale: 'zh' })
    if (!slug || slug.length === 0) {
      slug = 'tag-' + (index + 1)
    }
    const existing = db.prepare('SELECT id FROM tags WHERE slug = ?').get(slug)
    if (existing) {
      slug = slug + '-' + (index + 1)
    }
    insertTag.run(tag, slug)
  })

  console.log('创建示例文章...')
  const articles = [
    {
      title: 'Node.js 入门指南：从零开始构建 Web 应用',
      content: `<h2>什么是 Node.js？</h2>
<p>Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时环境，它让 JavaScript 能够在服务器端运行。Node.js 使用事件驱动、非阻塞 I/O 模型，使其轻量且高效。</p>
<h2>为什么选择 Node.js？</h2>
<ul>
<li><strong>高性能</strong>：基于 V8 引擎，执行速度快</li>
<li><strong>异步非阻塞</strong>：适合处理高并发请求</li>
<li><strong>统一的语言</strong>：前后端都使用 JavaScript</li>
<li><strong>丰富的生态系统</strong>：npm 拥有海量的开源包</li>
</ul>
<h2>快速开始</h2>
<pre><code>npm init -y
npm install express
node server.js</code></pre>
<p>通过以上几步，你就可以快速搭建一个 Node.js Web 服务器。Express.js 是最流行的 Node.js Web 框架，它提供了简洁的 API 来构建 Web 应用。</p>`,
      excerpt:
        'Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时，本文带你从零开始学习 Node.js 开发。',
      status: 'published',
      categoryId: 1,
      authorId: 1,
      tagIds: [2, 11, 12],
      metaTitle: 'Node.js 入门指南 | 从零构建 Web 应用',
      metaDescription:
        '全面的 Node.js 入门教程，涵盖 Express.js 框架、数据库操作和项目实战。',
      metaKeywords: 'Node.js, Express, JavaScript, Web开发, 后端',
    },
    {
      title: 'CSS Grid 布局完全指南',
      content: `<h2>什么是 CSS Grid？</h2>
<p>CSS Grid Layout 是 CSS 中最强大的布局系统。它是一个二维系统，可以同时处理列和行，非常适合创建复杂的网页布局。</p>
<h2>基本概念</h2>
<h3>网格容器</h3>
<pre><code>.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-gap: 20px;
}</code></pre>
<h3>网格项</h3>
<pre><code>.item {
  grid-column: span 2;
  grid-row: 1 / 3;
}</code></pre>
<h2>实战案例</h2>
<p>使用 Grid 可以轻松实现圣杯布局、瀑布流布局等常见页面结构。相比 Flexbox，Grid 更适合处理二维布局。</p>`,
      excerpt:
        'CSS Grid 是二维布局系统，本文详细介绍 Grid 布局的核心概念和实战技巧。',
      status: 'published',
      categoryId: 2,
      authorId: 2,
      tagIds: [5, 11],
      metaTitle: 'CSS Grid 布局完全指南',
      metaDescription:
        '深入学习 CSS Grid 布局，掌握网格容器、网格项、对齐方式等核心概念。',
      metaKeywords: 'CSS, Grid, 布局, 前端, 响应式',
    },
    {
      title: 'Docker 容器化部署最佳实践',
      content: `<h2>为什么需要容器化？</h2>
<p>Docker 容器化技术解决了"在我机器上可以运行"的经典问题。通过将应用及其依赖打包成容器，确保在任何环境中都能一致运行。</p>
<h2>Dockerfile 编写规范</h2>
<pre><code>FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
<h2>多阶段构建</h2>
<p>使用多阶段构建可以有效减小镜像体积，提高部署效率。</p>`,
      excerpt:
        'Docker 容器化部署的最佳实践指南，包括 Dockerfile 编写、镜像优化和 CI/CD 集成。',
      status: 'published',
      categoryId: 1,
      authorId: 1,
      tagIds: [8, 15],
      metaTitle: 'Docker 容器化部署最佳实践',
      metaDescription:
        'Docker 最佳实践指南，涵盖 Dockerfile 编写、镜像优化和多阶段构建。',
      metaKeywords: 'Docker, 容器化, DevOps, 部署, CI/CD',
    },
    {
      title: 'React 18 新特性详解',
      content: `<h2>React 18 的重大更新</h2>
<p>React 18 引入了多项重要特性，包括并发渲染、自动批处理和全新的 Suspense 功能。</p>
<h2>并发渲染</h2>
<p>并发渲染是 React 18 最核心的特性。它允许 React 同时准备多个版本的 UI，让应用在高负载下保持响应。</p>
<pre><code>import { createRoot } from 'react-dom/client';
const root = createRoot(document.getElementById('root'));
root.render(&lt;App /&gt;);</code></pre>
<h2>自动批处理</h2>
<p>React 18 自动对状态更新进行批处理，减少不必要的重渲染，提升应用性能。</p>`,
      excerpt:
        'React 18 带来了并发渲染、自动批处理等重磅特性，本文带你深入了解这些新变化。',
      status: 'published',
      categoryId: 1,
      authorId: 2,
      tagIds: [3, 11],
      metaTitle: 'React 18 新特性详解',
      metaDescription: 'React 18 并发渲染、自动批处理、Suspense 等新特性详解。',
      metaKeywords: 'React, React18, 前端, JavaScript, UI框架',
    },
    {
      title: '数据库设计范式与反范式',
      content: `<h2>数据库范式简介</h2>
<p>数据库范式是关系型数据库设计中用于减少数据冗余、提高数据一致性的规范。</p>
<h2>三大范式</h2>
<h3>第一范式（1NF）</h3>
<p>确保每列保持原子性，即每列都是不可再分的最小数据单元。</p>
<h3>第二范式（2NF）</h3>
<p>在满足 1NF 的基础上，确保每个非主键列完全依赖于主键。</p>
<h3>第三范式（3NF）</h3>
<p>在满足 2NF 的基础上，确保每个非主键列不传递依赖于主键。</p>
<h2>何时需要反范式？</h2>
<p>在高并发读场景下，适当的反范式设计可以显著提升查询性能，但需要在数据一致性方面做出权衡。</p>`,
      excerpt:
        '理解数据库三大范式与反范式设计，在实际项目中做出正确的架构决策。',
      status: 'published',
      categoryId: 1,
      authorId: 3,
      tagIds: [7, 13],
      metaTitle: '数据库设计范式与反范式',
      metaDescription: '深入理解数据库范式设计原则与反范式优化策略。',
      metaKeywords: '数据库, SQL, 范式, 架构, 后端',
    },
    {
      title: 'TypeScript 高级类型技巧',
      content: `<h2>TypeScript 类型系统</h2>
<p>TypeScript 的类型系统非常强大，掌握高级类型技巧可以大幅提升代码质量和开发效率。</p>
<h2>泛型</h2>
<pre><code>function identity&lt;T&gt;(arg: T): T {
  return arg;
}</code></pre>
<h2>条件类型</h2>
<pre><code>type IsString&lt;T&gt; = T extends string ? true : false;</code></pre>
<h2>映射类型</h2>
<pre><code>type Readonly&lt;T&gt; = {
  readonly [P in keyof T]: T[P];
};</code></pre>
<p>这些高级类型技巧在实际项目中非常实用，能够帮助你编写更安全、更优雅的代码。</p>`,
      excerpt:
        'TypeScript 高级类型技巧分享，包括泛型、条件类型、映射类型等实用特性。',
      status: 'draft',
      categoryId: 1,
      authorId: 3,
      tagIds: [10, 11],
      metaTitle: 'TypeScript 高级类型技巧',
      metaDescription: 'TypeScript 高级类型使用技巧，提升代码类型安全性。',
      metaKeywords: 'TypeScript, 类型系统, 泛型, 前端',
    },
  ]

  const insertArticle = db.prepare(`
    INSERT INTO articles (title, slug, content, excerpt, status, category_id, author_id, meta_title, meta_description, meta_keywords, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const insertArticleTag = db.prepare(
    'INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)',
  )

  articles.forEach((article) => {
    const slug = slugify(article.title, {
      lower: true,
      strict: true,
      locale: 'zh',
    })
    const result = insertArticle.run(
      article.title,
      slug,
      article.content,
      article.excerpt,
      article.status,
      article.categoryId,
      article.authorId,
      article.metaTitle,
      article.metaDescription,
      article.metaKeywords,
      article.status === 'published'
        ? new Date(
            Date.now() - Math.random() * 30 * 24 * 3600 * 1000,
          ).toISOString()
        : null,
    )

    const articleId = result.lastInsertRowid
    if (article.tagIds) {
      article.tagIds.forEach((tagId) => insertArticleTag.run(articleId, tagId))
    }
  })

  console.log('创建示例评论...')
  const insertComment = db.prepare(
    'INSERT INTO comments (article_id, user_id, author_name, content, status) VALUES (?, ?, ?, ?, ?)',
  )

  insertComment.run(
    1,
    2,
    '编辑李四',
    '写得非常好，Node.js 入门很清晰！',
    'approved',
  )
  insertComment.run(1, 3, '作者张三', '感谢分享，已收藏！', 'approved')
  insertComment.run(
    2,
    1,
    '管理员',
    'Grid 布局确实很强大，推荐大家学习。',
    'approved',
  )
  insertComment.run(
    3,
    null,
    '游客小王',
    'Docker 镜像优化技巧很实用！',
    'approved',
  )
  insertComment.run(
    4,
    null,
    '前端爱好者',
    'React 18 的并发模式值得期待',
    'pending',
  )

  console.log('创建站点设置...')
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
    'site_name',
    'CMS 内容管理系统',
  )
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
    'site_description',
    '高效的内容管理平台',
  )
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
    'posts_per_page',
    '10',
  )

  console.log('种子数据创建完成！')
  console.log('---')
  console.log('默认账号:')
  console.log('  管理员: admin / admin123')
  console.log('  编辑:   editor / editor123')
  console.log('  作者:   author / author123')
}

seed()
  .then(() => {
    console.log('初始化完成')
    process.exit(0)
  })
  .catch((err) => {
    console.error('初始化失败:', err)
    process.exit(1)
  })

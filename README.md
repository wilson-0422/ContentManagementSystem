# CMS 内容管理系统

一个功能完善的内容管理系统（CMS），基于 Node.js + Express + EJS + SQLite 构建。

## 技术栈

- **后端**: Node.js + Express.js
- **模板引擎**: EJS（服务端渲染）
- **数据库**: SQLite（better-sqlite3）
- **前端**: Bootstrap 5 + 原生 JavaScript
- **认证**: express-session + bcryptjs

## 功能特性

- 📝 **文章管理**: 创建、编辑、删除、发布/草稿/归档
- 📂 **分类系统**: 多级分类支持，SEO 友好 URL
- 🏷️ **标签系统**: 灵活的文章标签管理
- 🖼️ **媒体库**: 文件上传与管理
- 💬 **评论系统**: 前台评论 + 后台审核
- 👥 **用户角色**: 管理员/编辑/作者三级权限
- 🔍 **搜索功能**: 全文搜索文章
- 📊 **管理后台**: 仪表盘数据统计
- 🌐 **SEO 优化**: 自定义 Meta 标题、描述、关键词
- 📱 **响应式设计**: 适配桌面端和移动端

## 快速开始

### 安装依赖

```bash
cd repo
npm install
```

### 初始化种子数据

```bash
npm run seed
```

### 启动服务

```bash
npm start
```

访问 http://localhost:3000

### 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 编辑 | editor | editor123 |
| 作者 | author | author123 |

## 项目结构

```
repo/
├── server.js              # 应用入口
├── package.json           # 项目配置
├── seed.js                # 种子数据
├── config/
│   └── database.js        # 数据库配置与初始化
├── models/                # 数据模型层
│   ├── Article.js         # 文章模型
│   ├── User.js            # 用户模型
│   ├── Category.js        # 分类模型
│   ├── Tag.js             # 标签模型
│   ├── Media.js           # 媒体模型
│   └── Comment.js         # 评论模型
├── services/              # 业务逻辑层
│   ├── articleService.js
│   ├── userService.js
│   ├── categoryService.js
│   └── mediaService.js
├── controllers/           # 控制器层
│   ├── articleController.js
│   ├── authController.js
│   ├── categoryController.js
│   ├── tagController.js
│   ├── mediaController.js
│   ├── commentController.js
│   └── adminController.js
├── routes/                # 路由层
│   ├── articleRoutes.js
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   ├── tagRoutes.js
│   ├── mediaRoutes.js
│   ├── commentRoutes.js
│   └── adminRoutes.js
├── middleware/             # 中间件
│   ├── auth.js            # 认证中间件
│   ├── errorHandler.js    # 错误处理
│   └── upload.js          # 文件上传
├── views/                 # EJS 模板
│   ├── layouts/
│   │   └── main.ejs       # 主布局
│   ├── articles/          # 文章页面
│   ├── auth/              # 登录/注册
│   ├── admin/             # 管理后台
│   ├── errors/            # 错误页面
│   └── partials/          # 公共组件
├── public/                # 静态资源
│   ├── css/style.css
│   └── js/main.js
├── data/                  # SQLite 数据库文件
└── uploads/               # 上传文件目录
```

## 用户角色权限

| 权限 | 管理员 | 编辑 | 作者 |
|------|:------:|:----:|:----:|
| 管理所有文章 | ✅ | ✅ | ❌ |
| 管理自己的文章 | ✅ | ✅ | ✅ |
| 管理分类/标签 | ✅ | ✅ | ❌ |
| 管理用户 | ✅ | ❌ | ❌ |
| 管理媒体库 | ✅ | ✅ | ✅ |
| 审核评论 | ✅ | ✅ | ❌ |

## Docker 部署

```bash
docker build -t cms-app .
docker run -p 3000:3000 cms-app
```

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| PORT | 3000 | 服务端口 |
| SESSION_SECRET | cms-secret-key-2024 | 会话密钥 |
| NODE_ENV | development | 运行环境 |

## 许可证

MIT
# 星空梦境应用 (Starry Dream App)

一个基于 Next.js 15 和 MongoDB 的前后端一体梦境分享和助眠应用。

## 🚀 功能特性

- **梦境分享**: 用户可以分享和记录自己的梦境
- **AI 解梦**: 智能解析梦境含义
- **助眠音乐**: 精选助眠音乐和冥想音频
- **助眠师服务**: 专业助眠师在线服务
- **社交功能**: 用户互动、评论、点赞
- **徽章系统**: 成就徽章和等级系统
- **VIP 特权**: 高级功能和专属服务

## 🛠️ 技术栈

- **前端**: Next.js 15, React 19, TypeScript
- **后端**: Next.js API Routes, MongoDB, Mongoose
- **UI 组件**: Radix UI, Tailwind CSS
- **状态管理**: React Hooks
- **数据库**: MongoDB
- **开发工具**: ESLint, Prettier

## 📁 项目结构

```
starry-dream-app/
├── app/                    # Next.js 15 App Router
│   ├── api/               # API 路由
│   │   ├── dreams/        # 梦境相关接口
│   │   ├── comments/      # 评论相关接口
│   │   ├── users/         # 用户相关接口
│   │   ├── music/         # 音乐相关接口
│   │   └── sleep-masters/ # 助眠师相关接口
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── components/             # React 组件
│   ├── ui/                # UI 基础组件
│   ├── home-page.tsx      # 首页组件
│   ├── dream-detail-page.tsx # 梦境详情页
│   └── ...                # 其他页面组件
├── lib/                    # 工具库
│   ├── models/            # MongoDB 数据模型
│   ├── services/          # 数据服务层
│   ├── mongodb.ts         # 数据库连接
│   ├── constants.ts       # 静态数据
│   └── utils.ts           # 工具函数
├── hooks/                  # 自定义 Hooks
├── public/                 # 静态资源
└── styles/                 # 样式文件
```

## 🚀 快速开始

### 环境要求

- Node.js 18+ 
- MongoDB 6.0+
- pnpm/npm/yarn

### 安装依赖

```bash
# 使用 pnpm (推荐)
pnpm install

# 或使用 npm
npm install

# 或使用 yarn
yarn install
```

### 环境配置

1. 复制环境变量文件：
```bash
cp env.example .env.local
```

2. 编辑 `.env.local` 文件，配置 MongoDB 连接：
```env
MONGODB_URI=mongodb://localhost:27017/starry-dream-app
```

### 启动 MongoDB

确保 MongoDB 服务正在运行：

```bash
# macOS (使用 Homebrew)
brew services start mongodb-community

# 或直接启动
mongod --dbpath /usr/local/var/mongodb
```

### 初始化数据库

```bash
# 运行数据初始化脚本
pnpm run seed
```

### 启动开发服务器

```bash
pnpm run dev
```

应用将在 [http://localhost:3000](http://localhost:3000) 启动。

## 📚 API 文档

详细的 API 接口文档请查看 [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### 主要接口

- `GET /api/dreams` - 获取梦境列表
- `POST /api/dreams` - 创建新梦境
- `GET /api/dreams/{id}` - 获取梦境详情
- `PUT /api/dreams/{id}` - 更新梦境
- `DELETE /api/dreams/{id}` - 删除梦境
- `POST /api/dreams/{id}/like` - 点赞/取消点赞
- `GET /api/comments` - 获取评论列表
- `POST /api/comments` - 创建新评论
- `GET /api/users` - 获取用户列表
- `GET /api/music` - 获取音乐列表
- `GET /api/sleep-masters` - 获取助眠师列表

## 🗄️ 数据库模型

### 核心模型

- **Dream**: 梦境数据
- **User**: 用户信息
- **Comment**: 评论数据
- **Music**: 音乐资源
- **SleepMaster**: 助眠师信息
- **Badge**: 徽章系统

### 数据关系

- 用户可以有多个梦境
- 梦境可以有多个评论
- 用户可以关注其他用户
- 用户可以拥有多个徽章

## 🎨 组件使用

### 使用数据服务层

```typescript
import { DreamService } from '@/lib/services/dreamService';

// 获取梦境列表
const dreams = await DreamService.getDreams({ 
  page: 1, 
  limit: 10,
  search: '飞翔'
});

// 创建新梦境
const newDream = await DreamService.createDream({
  title: '新梦境',
  description: '梦境描述',
  content: '梦境内容',
  tags: ['飞翔', '自由'],
  author: '用户名',
  authorId: '用户ID'
});
```

### 直接调用 API

```typescript
// 获取梦境列表
const response = await fetch('/api/dreams?page=1&limit=10');
const data = await response.json();

// 创建新梦境
const newDream = await fetch('/api/dreams', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: '新梦境',
    description: '梦境描述',
    content: '梦境内容',
    author: '用户名',
    authorId: '用户ID'
  }),
});
```

## 🔧 开发指南

### 添加新的数据模型

1. 在 `lib/models/` 目录下创建新的模型文件
2. 定义 Mongoose Schema 和接口
3. 创建对应的 API 路由
4. 添加数据服务层方法

### 添加新的 API 接口

1. 在 `app/api/` 目录下创建新的路由文件
2. 实现 GET、POST、PUT、DELETE 等方法
3. 添加错误处理和参数验证
4. 更新 API 文档

### 样式开发

项目使用 Tailwind CSS 进行样式开发，支持：

- 响应式设计
- 深色/浅色主题
- 组件化样式
- 动画效果

## 🚀 部署

### 生产环境部署

1. 构建应用：
```bash
pnpm run build
```

2. 启动生产服务器：
```bash
pnpm run start
```

### 环境变量配置

生产环境需要配置以下环境变量：

```env
MONGODB_URI=mongodb://your-production-mongodb-uri
NEXT_PUBLIC_APP_URL=https://your-domain.com
JWT_SECRET=your-secret-key
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 项目 Issues: [GitHub Issues](https://github.com/your-username/starry-dream-app/issues)
- 邮箱: your-email@example.com

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

**注意**: 这是一个演示项目，生产环境使用前请确保：
- 添加适当的用户认证和权限控制
- 配置安全的数据库连接
- 添加数据验证和清理功能
- 实现适当的错误处理和日志记录

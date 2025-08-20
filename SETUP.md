# 星空梦境应用 - 启动配置指南

## 🚀 快速启动

### 1. 环境准备

确保你的系统已安装：
- **Node.js 18+** 
- **MongoDB 6.0+**
- **pnpm/npm/yarn** (推荐使用 pnpm)

### 2. 安装依赖

```bash
# 使用 pnpm (推荐)
pnpm install

# 或使用 npm
npm install

# 或使用 yarn
yarn install
```

### 3. 环境配置

1. **复制环境变量文件**：
```bash
cp env.example .env.local
```

2. **编辑 `.env.local` 文件**，配置 MongoDB 连接：
```env
MONGODB_URI=mongodb://localhost:27017/starry-dream-app
NEXT_PUBLIC_APP_NAME=星空梦境
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. 启动 MongoDB

#### macOS (使用 Homebrew)
```bash
# 安装 MongoDB
brew tap mongodb/brew
brew install mongodb-community

# 启动服务
brew services start mongodb-community

# 检查状态
brew services list | grep mongodb
```

#### 手动启动
```bash
# 创建数据目录
sudo mkdir -p /usr/local/var/mongodb
sudo chown -R $(whoami) /usr/local/var/mongodb

# 启动 MongoDB
mongod --dbpath /usr/local/var/mongodb
```

#### 使用 Docker
```bash
# 拉取镜像
docker pull mongo:6.0

# 启动容器
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  mongo:6.0

# 检查状态
docker ps | grep mongodb
```

### 5. 初始化数据库

选择以下任一方式初始化数据库：

#### 方式一：使用 TypeScript 脚本 (推荐)
```bash
pnpm run seed
```

#### 方式二：使用 JavaScript 脚本
```bash
pnpm run init-db
```

#### 方式三：手动初始化
```bash
# 进入 MongoDB shell
mongosh

# 创建数据库
use starry-dream-app

# 创建集合
db.createCollection('dreams')
db.createCollection('users')
db.createCollection('comments')
db.createCollection('music')
db.createCollection('sleepmasters')
db.createCollection('badges')

# 退出
exit
```

### 6. 启动应用

```bash
# 开发模式
pnpm run dev

# 或构建后启动
pnpm run build
pnpm run start
```

应用将在 [http://localhost:3000](http://localhost:3000) 启动。

## 🔧 配置说明

### MongoDB 连接配置

- **本地开发**: `mongodb://localhost:27017/starry-dream-app`
- **Docker**: `mongodb://localhost:27017/starry-dream-app`
- **云服务**: `mongodb+srv://username:password@cluster.mongodb.net/starry-dream-app`

### 环境变量说明

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `MONGODB_URI` | MongoDB 连接字符串 | `mongodb://localhost:27017/starry-dream-app` |
| `NEXT_PUBLIC_APP_NAME` | 应用名称 | `星空梦境` |
| `NEXT_PUBLIC_APP_URL` | 应用URL | `http://localhost:3000` |
| `JWT_SECRET` | JWT 密钥 | `your-secret-key-here` |

## 📊 数据库结构

### 集合说明

- **dreams**: 梦境数据
- **users**: 用户信息
- **comments**: 评论数据
- **music**: 音乐资源
- **sleepmasters**: 助眠师信息
- **badges**: 徽章系统

### 索引配置

- 梦境集合：标题、描述、内容全文搜索
- 用户集合：用户名、邮箱唯一索引
- 评论集合：梦境ID、用户ID索引
- 音乐集合：标题、艺术家全文搜索
- 助眠师集合：姓名、专长全文搜索

## 🚨 常见问题

### 1. MongoDB 连接失败

**错误信息**: `MongoServerError: connect ECONNREFUSED 127.0.0.1:27017`

**解决方案**:
```bash
# 检查 MongoDB 服务状态
brew services list | grep mongodb

# 重启服务
brew services restart mongodb-community

# 或手动启动
mongod --dbpath /usr/local/var/mongodb
```

### 2. 端口被占用

**错误信息**: `Port 3000 is already in use`

**解决方案**:
```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 或使用其他端口
pnpm run dev -- -p 3001
```

### 3. 数据库初始化失败

**错误信息**: `Database initialization failed`

**解决方案**:
```bash
# 检查 MongoDB 连接
mongosh --eval "db.runCommand('ping')"

# 手动创建数据库
mongosh
use starry-dream-app
exit

# 重新运行初始化脚本
pnpm run seed
```

### 4. 依赖安装失败

**错误信息**: `Cannot find module 'xxx'`

**解决方案**:
```bash
# 清理缓存
pnpm store prune
rm -rf node_modules
rm pnpm-lock.yaml

# 重新安装
pnpm install
```

## 🔍 调试技巧

### 1. 查看 MongoDB 日志

```bash
# 查看服务日志
brew services log mongodb-community

# 或查看系统日志
tail -f /usr/local/var/log/mongodb/mongo.log
```

### 2. 数据库连接测试

```bash
# 进入 MongoDB shell
mongosh

# 测试连接
db.runCommand('ping')

# 查看数据库
show dbs

# 查看集合
use starry-dream-app
show collections

# 查看数据
db.dreams.find().limit(1)
```

### 3. API 接口测试

```bash
# 测试梦境列表接口
curl "http://localhost:3000/api/dreams?page=1&limit=5"

# 测试用户列表接口
curl "http://localhost:3000/api/users?page=1&limit=5"

# 测试音乐列表接口
curl "http://localhost:3000/api/music?page=1&limit=5"
```

## 📱 开发工具推荐

### 1. MongoDB 管理工具

- **MongoDB Compass**: 官方图形化工具
- **Studio 3T**: 功能强大的管理工具
- **Robo 3T**: 轻量级管理工具

### 2. API 测试工具

- **Postman**: 功能完整的 API 测试工具
- **Insomnia**: 轻量级 API 测试工具
- **Thunder Client**: VS Code 插件

### 3. 数据库可视化

- **MongoDB Compass**: 官方可视化工具
- **TablePlus**: 支持多种数据库
- **Sequel Pro**: 轻量级数据库管理

## 🚀 生产环境部署

### 1. 环境变量配置

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/starry-dream-app
NEXT_PUBLIC_APP_URL=https://your-domain.com
JWT_SECRET=your-production-secret-key
NODE_ENV=production
```

### 2. 构建和启动

```bash
# 构建应用
pnpm run build

# 启动生产服务器
pnpm run start

# 或使用 PM2
pm2 start npm --name "starry-dream-app" -- start
```

### 3. 数据库备份

```bash
# 备份数据库
mongodump --uri="mongodb://localhost:27017/starry-dream-app" --out=./backup

# 恢复数据库
mongorestore --uri="mongodb://localhost:27017/starry-dream-app" ./backup/starry-dream-app
```

## 📞 技术支持

如果遇到问题，请：

1. 查看本文档的常见问题部分
2. 检查 MongoDB 服务状态
3. 查看应用控制台错误信息
4. 查看 MongoDB 日志
5. 提交 Issue 到项目仓库

---

**祝您使用愉快！** 🎉

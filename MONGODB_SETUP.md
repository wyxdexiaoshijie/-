# MongoDB 数据库连接设置指南

## 🚀 快速开始

### 方法 1: 使用 MongoDB Atlas (推荐)

1. 访问 [MongoDB Atlas](https://www.mongodb.com/atlas)
2. 创建免费账户
3. 创建新集群 (选择免费层 M0)
4. 设置数据库用户和密码
5. 获取连接字符串

#### 设置环境变量
在项目根目录创建 `.env.local` 文件：
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/starry-dream-app?retryWrites=true&w=majority
```

### 方法 2: 本地 MongoDB

#### 安装 MongoDB (macOS)
```bash
# 使用 Homebrew
brew tap mongodb/brew
brew install mongodb-community

# 启动 MongoDB 服务
brew services start mongodb/brew/mongodb-community
```

#### 设置环境变量
```bash
MONGODB_URI=mongodb://localhost:27017/starry-dream-app
```

### 方法 3: 使用 Docker

```bash
# 拉取 MongoDB 镜像
docker pull mongo:latest

# 运行 MongoDB 容器
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=starry-dream-app \
  mongo:latest
```

## 🔧 测试连接

### 运行测试脚本
```bash
# 使用 Node.js
node scripts/test-mongodb.js

# 或使用 npm script
npm run test:db
```

### 在 Next.js 中使用

```typescript
// app/api/example/route.ts
import connectDB from '@/lib/mongodb';

export async function GET() {
  try {
    await connectDB();
    // 你的数据库操作代码
    return Response.json({ message: '数据库连接成功' });
  } catch (error) {
    return Response.json({ error: '数据库连接失败' }, { status: 500 });
  }
}
```

## 📁 项目结构

```
starry-dream-app/
├── lib/
│   ├── mongodb.ts          # 主要连接文件
│   └── models/             # 数据模型
├── config/
│   └── database.ts         # 数据库配置
├── scripts/
│   └── test-mongodb.js     # 连接测试脚本
└── .env.local              # 环境变量 (需要创建)
```

## 🚨 常见问题

### 1. 连接被拒绝 (ECONNREFUSED)
- 检查 MongoDB 服务是否运行
- 验证端口号是否正确
- 确认防火墙设置

### 2. 认证失败
- 检查用户名和密码
- 确认数据库用户权限
- 验证连接字符串格式

### 3. 网络超时
- 检查网络连接
- 增加超时设置
- 使用本地数据库进行测试

## 🔒 安全建议

1. **不要在代码中硬编码连接字符串**
2. **使用环境变量管理敏感信息**
3. **定期更新数据库密码**
4. **限制数据库访问权限**
5. **启用网络访问控制**

## 📚 相关资源

- [MongoDB 官方文档](https://docs.mongodb.com/)
- [Mongoose 文档](https://mongoosejs.com/docs/)
- [Next.js 环境变量](https://nextjs.org/docs/basic-features/environment-variables)
- [MongoDB Atlas 教程](https://docs.atlas.mongodb.com/getting-started/)

## 🆘 获取帮助

如果遇到问题，请：
1. 检查控制台错误信息
2. 运行测试脚本
3. 查看 MongoDB 日志
4. 参考官方文档
5. 在项目 Issues 中提问

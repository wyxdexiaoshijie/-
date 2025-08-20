# 环境变量设置指南

## 🚨 重要提示

由于你的项目使用了 `.gitignore` 来忽略 `.env*` 文件，你需要手动创建环境变量文件。

## 📝 创建环境变量文件

### 方法 1: 创建 .env.local 文件

在项目根目录创建 `.env.local` 文件：

```bash
# 在项目根目录执行
touch .env.local
```

然后编辑文件内容：

```bash
# MongoDB 连接配置
MONGODB_URI=mongodb://localhost:27017/starry-dream-app

# 应用配置
NEXT_PUBLIC_APP_NAME=星空梦境
NEXT_PUBLIC_APP_URL=http://localhost:3000

# JWT 密钥
JWT_SECRET=your-secret-key-here
```

### 方法 2: 使用 MongoDB Atlas (推荐)

如果你没有本地 MongoDB，建议使用 MongoDB Atlas：

1. 访问 [MongoDB Atlas](https://www.mongodb.com/atlas)
2. 创建免费账户
3. 创建新集群
4. 获取连接字符串

然后在 `.env.local` 文件中设置：

```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/starry-dream-app?retryWrites=true&w=majority
```

## 🔧 验证环境变量

创建环境变量文件后，运行测试脚本：

```bash
# 使用兼容版本 (推荐)
npm run test:db:compatible

# 或使用标准版本
npm run test:db
```

## 📁 文件位置

```
starry-dream-app/
├── .env.local              # 创建这个文件 (被 .gitignore 忽略)
├── .env.example            # 示例文件 (已存在)
└── ENV_SETUP.md            # 本说明文件
```

## 🚨 注意事项

1. **不要提交 .env.local 文件到 Git**
2. **保护敏感信息 (密码、API密钥等)**
3. **在部署时设置正确的环境变量**
4. **定期更新密钥和密码**

## 🆘 常见问题

### Q: 为什么 .env.local 文件被忽略？
A: 这是安全考虑，防止敏感信息被意外提交到代码仓库。

### Q: 如何在不同环境中使用不同的配置？
A: 可以创建多个环境文件：
- `.env.development` - 开发环境
- `.env.production` - 生产环境
- `.env.local` - 本地环境 (优先级最高)

### Q: 环境变量不生效怎么办？
A: 检查以下几点：
1. 文件是否在正确位置
2. 变量名是否正确
3. 是否重启了开发服务器
4. 文件格式是否正确 (无空格、引号等)


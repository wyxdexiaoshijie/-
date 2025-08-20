# 星空梦境应用数据库设置指南

## 概述

本文档描述了如何设置和使用星空梦境应用的MongoDB数据库，包括数据库初始化、API配置和前后端联调。

## 数据库架构

### 集合结构

应用包含以下6个主要集合：

1. **users** - 用户信息
2. **dreams** - 梦境内容
3. **comments** - 评论数据
4. **music** - 音乐资源
5. **sleepmasters** - 助眠师信息
6. **badges** - 用户徽章

### 数据关系

- 用户 (users) ←→ 梦境 (dreams) - 一对多关系
- 梦境 (dreams) ←→ 评论 (comments) - 一对多关系
- 用户 (users) ←→ 徽章 (badges) - 多对多关系

## 环境配置

### 1. 环境变量

确保 `.env.local` 文件包含以下配置：

```bash
MONGODB_URI=mongodb://localhost:27017/starry-dream-app
NEXT_PUBLIC_APP_NAME=星空梦境
NEXT_PUBLIC_APP_URL=http://localhost:3000
JWT_SECRET=your-secret-key-here
```

### 2. MongoDB 服务

确保MongoDB服务正在运行：

```bash
# 启动MongoDB服务
brew services start mongodb-community

# 检查服务状态
brew services list | grep mongodb
```

## 数据库初始化

### 1. 初始化数据库

运行以下命令来创建数据库表和插入示例数据：

```bash
npm run init-db
```

这将创建：
- 3个用户（2个VIP用户，1个普通用户）
- 2个梦境（飞翔的梦境、海洋深处的秘密）
- 2首音乐（星空下的冥想、深海的呼唤）
- 2个助眠师（温柔小姐姐、心理导师）
- 3个徽章（梦境探索者、星空漫步者、VIP会员）

### 2. 添加评论数据

运行以下命令来添加示例评论：

```bash
node scripts/add-comments.js
```

这将为每个梦境添加2-3条评论。

### 3. 检查数据库状态

运行以下命令来查看数据库的完整状态：

```bash
node scripts/check-db-status.js
```

## API 接口

### 基础信息

- **基础URL**: `http://localhost:3000/api`
- **数据格式**: JSON
- **认证方式**: 暂无（可根据需要添加JWT认证）

### 主要接口

#### 梦境相关
- `GET /api/dreams` - 获取梦境列表
- `GET /api/dreams/{id}` - 获取单个梦境详情
- `POST /api/dreams` - 创建新梦境
- `PUT /api/dreams/{id}` - 更新梦境
- `DELETE /api/dreams/{id}` - 删除梦境
- `POST /api/dreams/{id}/like` - 点赞/取消点赞

#### 评论相关
- `GET /api/comments` - 获取评论列表
- `POST /api/comments` - 创建新评论

#### 用户相关
- `GET /api/users` - 获取用户列表
- `POST /api/users` - 创建新用户

#### 音乐相关
- `GET /api/music` - 获取音乐列表
- `POST /api/music` - 创建新音乐

#### 助眠师相关
- `GET /api/sleep-masters` - 获取助眠师列表
- `POST /api/sleep-masters` - 创建新助眠师

## 前后端联调

### 1. 启动开发服务器

```bash
npm run dev
```

### 2. 测试API接口

#### 获取梦境列表
```bash
curl "http://localhost:3000/api/dreams"
```

#### 获取用户列表
```bash
curl "http://localhost:3000/api/users"
```

#### 获取音乐列表
```bash
curl "http://localhost:3000/api/music"
```

#### 获取助眠师列表
```bash
curl "http://localhost:3000/api/sleep-masters"
```

#### 获取评论列表
```bash
curl "http://localhost:3000/api/comments?dreamId=68a35586121788306923e6a7"
```

#### 创建新评论
```bash
curl -X POST "http://localhost:3000/api/comments" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "这是一个测试评论",
    "user": "测试用户",
    "userId": "68a35586121788306923e6a6",
    "avatar": "/user-avatar-5.png",
    "dreamId": "68a35586121788306923e6a8"
  }'
```

### 3. 前端集成

前端组件可以直接调用这些API接口：

```typescript
// 获取梦境列表
const response = await fetch('/api/dreams');
const data = await response.json();

// 创建新梦境
const newDream = await fetch('/api/dreams', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: '新梦境',
    description: '梦境描述',
    content: '梦境内容',
    author: '用户名',
    authorId: '用户ID'
  }),
});
```

## 数据库管理

### 1. 查看数据库

```bash
mongosh starry-dream-app
```

### 2. 查看集合

```bash
show collections
```

### 3. 查看数据

```bash
# 查看梦境数据
db.dreams.find().pretty()

# 查看用户数据
db.users.find().pretty()

# 查看评论数据
db.comments.find().pretty()
```

### 4. 重置数据库

如果需要重新初始化数据库：

```bash
# 清空所有数据
mongosh starry-dream-app --eval "db.dropDatabase()"

# 重新初始化
npm run init-db
node scripts/add-comments.js
```

## 故障排除

### 常见问题

1. **MongoDB连接失败**
   - 检查MongoDB服务是否启动
   - 验证连接字符串是否正确
   - 检查防火墙设置

2. **API返回错误**
   - 检查数据库连接
   - 验证数据格式
   - 查看服务器日志

3. **数据不显示**
   - 检查数据库是否有数据
   - 验证API查询参数
   - 检查数据关联关系

### 日志查看

开发服务器日志会显示在终端中，包括：
- 数据库连接状态
- API请求和响应
- 错误信息

## 性能优化

### 1. 索引优化

数据库已创建以下索引：
- 梦境：标题、描述、内容的文本搜索索引
- 用户：用户名和邮箱的唯一索引
- 评论：梦境ID和创建时间的索引

### 2. 连接池

API使用MongoDB连接池来管理数据库连接，提高性能。

### 3. 分页支持

所有列表API都支持分页，避免一次性加载大量数据。

## 扩展功能

### 1. 用户认证

可以添加JWT认证来保护API接口：

```typescript
// 在API路由中添加认证中间件
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization');
  if (!token || !verifyToken(token)) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }
  // ... 其他逻辑
}
```

### 2. 数据验证

可以添加Zod或其他验证库来验证请求数据：

```typescript
import { z } from 'zod';

const DreamSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  content: z.string().min(1).max(2000),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const validatedData = DreamSchema.parse(body);
  // ... 使用验证后的数据
}
```

### 3. 缓存策略

可以添加Redis缓存来提高API响应速度：

```typescript
import { redis } from '@/lib/redis';

export async function GET(request: NextRequest) {
  const cacheKey = `dreams:${page}:${limit}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return NextResponse.json(JSON.parse(cached));
  }
  
  // ... 从数据库获取数据
  
  await redis.setex(cacheKey, 300, JSON.stringify(result));
  return NextResponse.json(result);
}
```

## 总结

通过本指南，你已经成功设置了星空梦境应用的完整数据库环境，包括：

✅ MongoDB数据库服务启动  
✅ 数据库表结构创建  
✅ 示例数据插入  
✅ API接口配置  
✅ 前后端联调测试  
✅ 数据库状态监控  

现在你可以开始进行前端开发，调用这些API接口来构建完整的用户界面。所有的基础设施都已经准备就绪！

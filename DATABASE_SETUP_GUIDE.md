# 🗄️ 数据库设置和Mock数据指南

## 概述

这个项目现在包含了完整的数据库种子脚本和通用API服务架构，可以快速生成大量测试数据并提供统一的API接口。

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动MongoDB
确保MongoDB服务正在运行：
```bash
# macOS (使用Homebrew)
brew services start mongodb-community

# 或者直接启动
mongod
```

### 3. 生成种子数据
```bash
npm run seed
```

这将生成：
- **50个用户** (包含各种角色和VIP状态)
- **100个梦境** (包含完整的图片、标签、解析等)
- **30首音乐** (不同分类的助眠音乐)
- **20个睡眠大师** (不同专业和在线状态)
- **200条树洞消息** (匿名和实名消息)
- **300条评论** (关联到梦境的评论)

### 4. 启动服务
```bash
# 启动API服务器 (端口3001)
npm run dev:server

# 启动前端开发服务器 (端口3000)
npm run dev
```

## 📊 数据结构

### 用户 (Users)
```javascript
{
  _id: ObjectId,
  username: "星辰",
  email: "user1@starry-dream.com",
  avatar: "https://images.unsplash.com/...",
  bio: "这是星辰的个人简介，热爱探索梦境的奥秘。",
  followers: 234,
  following: 156,
  dreamCount: 12,
  isVip: true,
  badges: ["梦境探索者", "星空漫步者"],
  createdAt: Date
}
```

### 梦境 (Dreams)
```javascript
{
  _id: ObjectId,
  title: "飞翔的梦境",
  description: "这是一个关于飞翔的梦境的神奇梦境...",
  content: "在这个梦境中，我体验了前所未有的飞翔感受...",
  images: ["https://images.unsplash.com/..."],
  tags: ["飞翔", "自由", "天空"],
  author: "梦想家小李",
  authorId: {
    _id: "user1",
    username: "梦想家小李",
    avatar: "https://images.unsplash.com/..."
  },
  interpretation: "飞翔的梦境通常象征着对自由的渴望...",
  isFollowing: false,
  likes: 234,
  comments: 45,
  createdAt: Date,
  updatedAt: Date
}
```

### 音乐 (Music)
```javascript
{
  _id: ObjectId,
  title: "星空下的冥想",
  artist: "梦境音乐家",
  duration: "15:30",
  cover: "https://images.unsplash.com/...",
  url: "https://example.com/music/1.mp3",
  category: "冥想",
  tags: ["助眠", "放松", "冥想"],
  plays: 5432,
  likes: 234,
  createdAt: Date
}
```

### 睡眠大师 (Sleep Masters)
```javascript
{
  _id: ObjectId,
  name: "温柔小姐姐",
  avatar: "https://images.unsplash.com/...",
  rating: 4.9,
  price: "￥68/小时",
  specialty: "温柔陪伴",
  bio: "专业的温柔陪伴师，拥有丰富的经验...",
  online: true,
  totalSessions: 456,
  experience: "3年",
  tags: ["专业", "温柔", "耐心"],
  createdAt: Date
}
```

## 🔧 API服务架构

### 通用基类 (BaseApiService)
所有API服务都继承自通用基类，提供标准的CRUD操作：

```typescript
class ResourceApiService<T> extends BaseApiService {
  async getList(params?: QueryParams): Promise<ApiResponse<T[]>>
  async getById(id: string): Promise<ApiResponse<T>>
  async create(data: Partial<T>): Promise<ApiResponse<T>>
  async update(id: string, data: Partial<T>): Promise<ApiResponse<T>>
  async delete(id: string): Promise<ApiResponse<void>>
  async search(query: string): Promise<ApiResponse<T[]>>
  // ... 更多通用方法
}
```

### 专用API服务
每个资源都有专门的API服务类：

```typescript
// 梦境API
export const dreamAPI = new DreamApiService();
await dreamAPI.getDreams({ page: 1, limit: 20 });
await dreamAPI.likeDream(dreamId);
await dreamAPI.getTrendingDreams();

// 用户API
export const userAPI = new UserApiService();
await userAPI.login({ username, password });
await userAPI.followUser(userId);

// 音乐API
export const musicAPI = new MusicApiService();
await musicAPI.getMusicByCategory('冥想');
await musicAPI.playMusic(musicId);

// 睡眠大师API
export const sleepMasterAPI = new SleepMasterApiService();
await sleepMasterAPI.getOnlineMasters();
await sleepMasterAPI.bookSession(masterId, sessionData);

// 树洞API
export const treeHoleAPI = new TreeHoleApiService();
await treeHoleAPI.getMessages({ page: 1 });
await treeHoleAPI.postMessage(content, true);
```

## 🛣️ 路由懒加载

项目使用React Router实现路由懒加载，所有页面组件都是按需加载：

```typescript
// 懒加载配置
const HomePage = lazy(() => import('@/components/home-page'));
const TreeHolePage = lazy(() => import('@/components/tree-hole-page'));
// ... 更多页面

// 路由配置
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/tree-hole" element={<TreeHolePage />} />
  <Route path="/dream/:id" element={<DreamDetailPage />} />
  // ... 更多路由
</Routes>
```

## 📈 性能优化

### 1. 代码分割
- 所有页面组件都使用懒加载
- 减少初始包大小
- 提高首屏加载速度

### 2. API缓存
- 通用API服务支持缓存
- 减少重复请求
- 提升用户体验

### 3. 数据分页
- 所有列表API都支持分页
- 减少单次数据传输量
- 支持无限滚动

## 🔍 使用示例

### 获取梦境列表
```typescript
import { dreamAPI } from '@/lib/services/apiService';

const fetchDreams = async () => {
  try {
    const response = await dreamAPI.getDreams({
      page: 1,
      limit: 20,
      search: '飞翔',
      tag: '自由'
    });

    if (response.success) {
      console.log('梦境列表:', response.data.dreams);
    }
  } catch (error) {
    console.error('获取梦境失败:', error);
  }
};
```

### 创建新梦境
```typescript
const createDream = async (dreamData) => {
  try {
    const response = await dreamAPI.create({
      title: '我的新梦境',
      description: '这是一个神奇的梦境...',
      content: '详细的梦境内容...',
      tags: ['奇幻', '冒险'],
      images: ['image1.jpg', 'image2.jpg']
    });

    if (response.success) {
      console.log('梦境创建成功:', response.data);
    }
  } catch (error) {
    console.error('创建梦境失败:', error);
  }
};
```

### 搜索用户
```typescript
const searchUsers = async (query) => {
  try {
    const response = await userAPI.search(query, {
      page: 1,
      limit: 10
    });

    if (response.success) {
      console.log('搜索结果:', response.data);
    }
  } catch (error) {
    console.error('搜索失败:', error);
  }
};
```

## 🎯 下一步

1. **完善API实现**: 在Express服务器中实现完整的CRUD操作
2. **添加认证**: 实现JWT认证和权限控制
3. **实时功能**: 添加WebSocket支持实时聊天和通知
4. **文件上传**: 实现图片和音频文件上传功能
5. **缓存优化**: 添加Redis缓存提升性能
6. **监控日志**: 添加API监控和错误日志

## 🎉 总结

现在你有了：
- ✅ **完整的数据库种子脚本** - 一键生成大量测试数据
- ✅ **通用API服务架构** - 统一的CRUD操作和错误处理
- ✅ **路由懒加载** - 优化的代码分割和加载性能
- ✅ **类型安全** - 完整的TypeScript类型定义
- ✅ **可扩展架构** - 易于添加新的资源和功能

运行 `npm run seed` 开始体验吧！🚀

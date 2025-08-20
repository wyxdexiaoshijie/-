# 星空梦境应用 API 文档

## 概述

本文档描述了星空梦境应用的 RESTful API 接口规范。所有接口都遵循 REST 设计原则，使用 JSON 格式进行数据交换。

## 基础信息

- **基础URL**: `http://localhost:3000/api`
- **数据格式**: JSON
- **认证方式**: 暂无（可根据需要添加 JWT 认证）

## 通用响应格式

所有 API 响应都遵循以下格式：

```json
{
  "success": true,
  "data": {}, // 或 []
  "message": "操作成功",
  "pagination": {} // 分页接口包含此字段
}
```

错误响应格式：

```json
{
  "success": false,
  "message": "错误描述"
}
```

## 1. 梦境相关接口

### 1.1 获取梦境列表

**接口**: `GET /api/dreams`

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 10
- `search` (可选): 搜索关键词
- `tag` (可选): 标签筛选

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "title": "飞翔的梦境",
      "images": ["/flying-dream-starry-night.png"],
      "description": "在星空中自由飞翔...",
      "content": "梦见自己在夜空中飞翔...",
      "likes": 234,
      "comments": 45,
      "author": "梦境探索者",
      "authorId": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
        "username": "梦境探索者",
        "avatar": "/user-avatar-1.png"
      },
      "tags": ["飞翔", "自由", "星空"],
      "interpretation": "飞翔梦境通常象征着...",
      "isFollowing": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 8,
    "pages": 1
  }
}
```

### 1.2 获取单个梦境详情

**接口**: `GET /api/dreams/{id}`

**路径参数**:
- `id`: 梦境ID

**响应示例**:
```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "title": "飞翔的梦境",
    "images": ["/flying-dream-starry-night.png"],
    "description": "在星空中自由飞翔...",
    "content": "梦见自己在夜空中飞翔...",
    "likes": 234,
    "comments": 45,
    "author": "梦境探索者",
    "authorId": {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "username": "梦境探索者",
      "avatar": "/user-avatar-1.png"
    },
    "tags": ["飞翔", "自由", "星空"],
    "interpretation": "飞翔梦境通常象征着...",
    "isFollowing": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 1.3 创建新梦境

**接口**: `POST /api/dreams`

**请求体**:
```json
{
  "title": "新梦境标题",
  "images": ["/image1.png", "/image2.png"],
  "description": "梦境描述",
  "content": "梦境详细内容",
  "tags": ["标签1", "标签2"],
  "interpretation": "梦境解析",
  "author": "作者名称",
  "authorId": "64f8a1b2c3d4e5f6a7b8c9d1"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d2",
    "title": "新梦境标题",
    "images": ["/image1.png", "/image2.png"],
    "description": "梦境描述",
    "content": "梦境详细内容",
    "likes": 0,
    "comments": 0,
    "author": "作者名称",
    "authorId": "64f8a1b2c3d4e5f6a7b8c9d1",
    "tags": ["标签1", "标签2"],
    "interpretation": "梦境解析",
    "isFollowing": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "梦境创建成功"
}
```

### 1.4 更新梦境

**接口**: `PUT /api/dreams/{id}`

**路径参数**:
- `id`: 梦境ID

**请求体**:
```json
{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "content": "更新后的内容"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "title": "更新后的标题",
    "description": "更新后的描述",
    "content": "更新后的内容",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  },
  "message": "梦境更新成功"
}
```

### 1.5 删除梦境

**接口**: `DELETE /api/dreams/{id}`

**路径参数**:
- `id`: 梦境ID

**响应示例**:
```json
{
  "success": true,
  "message": "梦境删除成功"
}
```

### 1.6 点赞/取消点赞梦境

**接口**: `POST /api/dreams/{id}/like`

**路径参数**:
- `id`: 梦境ID

**请求体**:
```json
{
  "action": "like" // 或 "unlike"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "likes": 235
  },
  "message": "点赞成功"
}
```

## 2. 评论相关接口

### 2.1 获取评论列表

**接口**: `GET /api/comments`

**查询参数**:
- `dreamId` (必需): 梦境ID
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d3",
      "content": "我也经常做这样的梦！感觉很真实",
      "user": "星空漫步者",
      "userId": {
        "_id": "64f8a1b2c3d4e5f6a7b8c9d4",
        "username": "星空漫步者",
        "avatar": "/user-avatar-1.png"
      },
      "avatar": "/user-avatar-1.png",
      "dreamId": "64f8a1b2c3d4e5f6a7b8c9d0",
      "likes": 12,
      "createdAt": "2024-01-15T08:30:00.000Z",
      "updatedAt": "2024-01-15T08:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "pages": 1
  }
}
```

### 2.2 创建新评论

**接口**: `POST /api/comments`

**请求体**:
```json
{
  "content": "评论内容",
  "user": "用户名",
  "userId": "64f8a1b2c3d4e5f6a7b8c9d4",
  "avatar": "/user-avatar-1.png",
  "dreamId": "64f8a1b2c3d4e5f6a7b8c9d0"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d5",
    "content": "评论内容",
    "user": "用户名",
    "userId": "64f8a1b2c3d4e5f6a7b8c9d4",
    "avatar": "/user-avatar-1.png",
    "dreamId": "64f8a1b2c3d4e5f6a7b8c9d0",
    "likes": 0,
    "createdAt": "2024-01-15T10:40:00.000Z",
    "updatedAt": "2024-01-15T10:40:00.000Z"
  },
  "message": "评论创建成功"
}
```

## 3. 用户相关接口

### 3.1 获取用户列表

**接口**: `GET /api/users`

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `search` (可选): 搜索用户名

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d1",
      "username": "星辰",
      "avatar": "/user-avatar-1.png",
      "isVIP": true,
      "badges": ["64f8a1b2c3d4e5f6a7b8c9d6"]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 20,
    "pages": 1
  }
}
```

### 3.2 创建新用户

**接口**: `POST /api/users`

**请求体**:
```json
{
  "username": "新用户名",
  "email": "user@example.com",
  "avatar": "/user-avatar-1.png"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d7",
    "username": "新用户名",
    "email": "user@example.com",
    "avatar": "/user-avatar-1.png",
    "isVIP": false,
    "badges": [],
    "followers": [],
    "following": [],
    "createdAt": "2024-01-15T10:45:00.000Z",
    "updatedAt": "2024-01-15T10:45:00.000Z"
  },
  "message": "用户创建成功"
}
```

## 4. 音乐相关接口

### 4.1 获取音乐列表

**接口**: `GET /api/music`

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `category` (可选): 音乐分类
- `search` (可选): 搜索关键词

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d8",
      "title": "星空下的冥想",
      "artist": "梦境音乐家",
      "duration": "15:30",
      "cover": "/music-cover-1.png",
      "url": "data:audio/wav;base64,...",
      "category": "助眠",
      "playCount": 0,
      "createdAt": "2024-01-15T10:50:00.000Z",
      "updatedAt": "2024-01-15T10:50:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "pages": 1
  }
}
```

### 4.2 创建新音乐

**接口**: `POST /api/music`

**请求体**:
```json
{
  "title": "新音乐标题",
  "artist": "艺术家名称",
  "duration": "10:00",
  "cover": "/cover.png",
  "url": "音频文件URL",
  "category": "助眠"
}
```

## 5. 助眠师相关接口

### 5.1 获取助眠师列表

**接口**: `GET /api/sleep-masters`

**查询参数**:
- `page` (可选): 页码，默认 1
- `limit` (可选): 每页数量，默认 20
- `online` (可选): 是否在线
- `specialty` (可选): 专长领域
- `search` (可选): 搜索关键词

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f8a1b2c3d4e5f6a7b8c9d9",
      "name": "温柔小姐姐",
      "avatar": "/sleep-master-1.png",
      "rating": 4.9,
      "price": "￥68/小时",
      "specialty": "温柔陪伴",
      "online": true,
      "description": "专业助眠师，擅长温柔陪伴",
      "experience": 3,
      "languages": ["中文", "英文"],
      "availableTime": ["19:00-22:00", "22:00-01:00"],
      "createdAt": "2024-01-15T10:55:00.000Z",
      "updatedAt": "2024-01-15T10:55:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "pages": 1
  }
}
```

### 5.2 创建新助眠师

**接口**: `POST /api/sleep-masters`

**请求体**:
```json
{
  "name": "助眠师姓名",
  "avatar": "/avatar.png",
  "rating": 4.5,
  "price": "￥88/小时",
  "specialty": "心理疏导",
  "description": "专业心理疏导师",
  "experience": 5,
  "languages": ["中文"],
  "availableTime": ["20:00-23:00"]
}
```

## 6. 错误码说明

| HTTP状态码 | 说明 |
|-----------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 7. 使用示例

### 前端调用示例

```typescript
// 获取梦境列表
const response = await fetch('/api/dreams?page=1&limit=10');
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

### 使用数据服务层

```typescript
import { DreamService } from '@/lib/services/dreamService';

// 获取梦境列表
const dreams = await DreamService.getDreams({ page: 1, limit: 10 });

// 创建新梦境
const newDream = await DreamService.createDream({
  title: '新梦境',
  description: '梦境描述',
  content: '梦境内容',
  tags: ['标签1', '标签2'],
  author: '用户名',
  authorId: '用户ID'
});
```

## 8. 部署说明

1. 确保 MongoDB 服务已启动
2. 配置环境变量（参考 `env.example` 文件）
3. 运行数据库初始化脚本：`npm run seed`
4. 启动应用：`npm run dev`

## 9. 注意事项

1. 所有时间字段使用 ISO 8601 格式
2. 图片和音频文件路径需要配置正确的静态资源目录
3. 建议在生产环境中添加用户认证和权限控制
4. 可以根据需要添加数据验证和清理功能

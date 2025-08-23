# 星梦解析 - 视频系统文档

## 概述

星梦解析项目现在包含了一个完整的视频管理系统，专门用于存储和管理梦境还原生成的视频。该系统支持视频的创建、存储、查询、播放和管理。

## 数据库设计

### Video 模型

视频表包含以下主要字段：

#### 基本信息
- `title`: 视频标题
- `description`: 视频描述
- `videoUrl`: 视频文件URL
- `thumbnailUrl`: 缩略图URL
- `duration`: 视频时长

#### 梦境关联
- `dreamId`: 关联的梦境ID
- `dreamTitle`: 梦境标题
- `dreamDescription`: 梦境描述

#### 生成信息
- `generationType`: 生成类型 (ai_generated, template_based, custom_upload)
- `generationModel`: 使用的AI模型
- `generationPrompt`: 生成提示词
- `generationParams`: 生成参数

#### 分类和状态
- `category`: 视频分类 (梦境科普, 梦境还原, 象征解析, 心理分析, 冥想引导)
- `status`: 状态 (generating, completed, failed, processing)
- `isPublic`: 是否公开
- `isApproved`: 是否通过审核

#### 统计信息
- `viewCount`: 播放次数
- `likeCount`: 点赞数
- `shareCount`: 分享次数

## API 接口

### 1. 获取视频列表

```javascript
// 获取公开视频（用于内容中心）
GET /api/videos?type=public&category=梦境科普&page=1&limit=10

// 获取用户视频
GET /api/videos?type=user&userId=xxx&page=1&limit=20

// 获取梦境相关视频
GET /api/videos?type=dream&dreamId=xxx
```

### 2. 创建视频生成任务

```javascript
POST /api/videos
{
  "dreamId": "梦境ID",
  "userId": "用户ID",
  "userName": "用户名",
  "generationParams": {
    "model": "stable-video-diffusion",
    "duration": "30",
    "style": "ethereal"
  }
}
```

### 3. 获取单个视频

```javascript
// 获取视频详情
GET /api/videos/[id]

// 获取视频详情并增加播放次数
GET /api/videos/[id]?incrementView=true
```

### 4. 更新视频状态

```javascript
PUT /api/videos/[id]
{
  "status": "completed",
  "videoUrl": "https://example.com/video.mp4",
  "thumbnailUrl": "https://example.com/thumb.jpg"
}
```

### 5. 删除视频

```javascript
DELETE /api/videos/[id]
{
  "userId": "用户ID"
}
```

## 前端集成

### 在内容页面中使用

```typescript
import { videoAPI } from '@/lib/services/apiService';

// 获取公开视频列表
const videosResponse = await videoAPI.getPublicVideos('梦境科普', 1, 10);

if (videosResponse.success) {
  const videos = videosResponse.data.videos;
  // 处理视频数据
}
```

### 创建视频生成任务

```typescript
// 在梦境详情页面创建视频
const result = await videoAPI.createVideoTask(
  dreamId,
  userId,
  userName,
  {
    model: 'stable-video-diffusion',
    duration: '45',
    style: 'dreamy'
  }
);

if (result.success) {
  console.log('视频生成任务已启动:', result.data.videoId);
}
```

## 数据初始化

### 运行初始化脚本

```bash
# 初始化示例视频数据
node scripts/initVideoData.js
```

该脚本会创建以下示例数据：
- 3个梦境科普视频
- 2个梦境还原视频
- 所有视频都设置为公开且已审核通过

## 视频播放处理

### CORS 问题解决方案

当前系统采用以下策略处理视频播放的CORS问题：

1. **演示模式**: 对于没有有效视频URL的内容，显示美观的演示界面
2. **错误处理**: 当视频加载失败时，自动切换到演示模式
3. **用户提示**: 清楚标识哪些是演示内容

### 视频详情页面

```typescript
// 视频详情页面会根据视频状态显示不同内容
{videoUrl && !videoError ? (
  <video src={videoUrl} ... /> // 真实视频
) : (
  <div>演示模式界面</div> // 演示界面
)}
```

## 存储配置

### 支持的存储提供商

- `local`: 本地存储
- `oss`: 阿里云对象存储
- `cos`: 腾讯云对象存储
- `s3`: AWS S3

### 配置示例

```javascript
// 在视频模型中配置存储信息
{
  storageProvider: 'oss',
  storagePath: '/videos/dream-restoration/video_id.mp4',
  videoUrl: 'https://your-domain.com/videos/video_id.mp4'
}
```

## 使用流程

### 1. 梦境视频生成流程

1. 用户在梦境详情页点击"生成视频"
2. 系统调用 `videoAPI.createVideoTask()` 创建生成任务
3. 后台异步处理视频生成（当前为模拟）
4. 生成完成后更新视频状态和URL
5. 用户可以在个人中心查看生成的视频

### 2. 内容中心展示流程

1. 内容页面调用 `videoAPI.getPublicVideos()` 获取公开视频
2. 优先显示数据库中的真实视频数据
3. 如果没有数据，显示默认的演示视频
4. 用户点击视频进入详情页面播放

### 3. 视频管理流程

1. 管理员可以审核用户生成的视频
2. 设置视频的公开状态和审核状态
3. 监控视频播放统计数据
4. 管理视频存储和CDN分发

## 扩展功能

### 未来可以添加的功能

1. **视频转码**: 支持多种格式和分辨率
2. **CDN加速**: 集成CDN服务提高播放速度
3. **水印添加**: 为生成的视频添加品牌水印
4. **批量处理**: 支持批量生成和处理视频
5. **实时进度**: 显示视频生成的实时进度
6. **视频编辑**: 简单的视频剪辑和特效功能

## 注意事项

1. **存储空间**: 视频文件较大，需要充足的存储空间
2. **带宽消耗**: 视频播放会消耗较多带宽
3. **生成时间**: AI视频生成需要较长时间，需要异步处理
4. **版权问题**: 确保生成的视频内容符合版权要求
5. **审核机制**: 建立完善的内容审核机制

## 技术栈

- **数据库**: MongoDB (Mongoose ODM)
- **后端**: Node.js + Next.js API Routes
- **前端**: React + TypeScript
- **视频处理**: 预留接口支持FFmpeg等工具
- **存储**: 支持多种云存储服务

## 联系支持

如有问题或建议，请联系开发团队。

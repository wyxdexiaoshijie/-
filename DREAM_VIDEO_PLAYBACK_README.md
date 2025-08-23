# 梦境视频播放功能说明

## 功能概述

梦境详情页面现在支持智能视频播放功能，能够：

1. **优先播放数据库视频** - 从数据库中随机选择已完成的梦境视频
2. **备用在线视频** - 如果数据库中没有视频，则播放精选的在线免费视频
3. **智能加载状态** - 显示加载进度，提供良好的用户体验

## 工作流程

```
用户点击"梦境还原" → 组件挂载时获取视频资源
     ↓
查询数据库中已完成的视频 → 随机选择一个视频
     ↓
如果数据库有视频 → 使用数据库视频URL和标题
     ↓
如果数据库无视频 → 使用预设的在线免费视频
     ↓
显示视频播放界面 → 支持全屏、控制等功能
```

## 技术实现

### 1. 视频资源获取

```typescript
const fetchRandomVideo = async () => {
  try {
    setIsLoadingVideo(true)

    // 首先尝试从数据库获取已完成的梦境视频
    const response = await fetch('/api/dream-videos?status=completed&limit=50')
    const data = await response.json()

    if (data.success && data.data && data.data.length > 0) {
      // 随机选择一个视频
      const randomIndex = Math.floor(Math.random() * data.data.length)
      const selectedVideo = data.data[randomIndex]

      if (selectedVideo.videoUrl) {
        setVideoUrl(selectedVideo.videoUrl)
        setVideoTitle(selectedVideo.dreamTitle || '梦境还原')
        return
      }
    }

    // 如果数据库中没有视频，使用在线免费视频
    const freeVideos = [
      {
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        title: '梦境还原 - 奇幻世界'
      },
      // ... 更多视频
    ]

    const randomFreeVideo = freeVideos[Math.floor(Math.random() * freeVideos.length)]
    setVideoUrl(randomFreeVideo.url)
    setVideoTitle(randomFreeVideo.title)

  } catch (error) {
    // 错误处理，使用默认视频
  } finally {
    setIsLoadingVideo(false)
  }
}
```

### 2. 动态视频播放

```typescript
{!isLoadingVideo && videoUrl && (
  <video
    ref={videoRef}
    src={videoUrl}
    className={`w-full object-contain ${isFullscreen ? "h-screen" : "h-auto max-h-[60vh]"}`}
    onPlay={() => setIsVideoPlaying(true)}
    onPause={() => setIsVideoPlaying(false)}
    onTimeUpdate={handleTimeUpdate}
    onLoadedMetadata={handleLoadedMetadata}
    onError={handleVideoError}
    controls={false}
    onClick={toggleVideo}
    crossOrigin="anonymous"
  />
)}
```

### 3. 加载状态显示

```typescript
{isLoadingVideo && (
  <div className="w-full bg-slate-800 flex items-center justify-center min-h-[300px]">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
      <p className="text-white">正在加载视频资源...</p>
    </div>
  </div>
)}
```

## 视频资源配置

### 数据库视频
- **来源**: `/api/dream-videos?status=completed`
- **筛选**: 只获取状态为"completed"的视频
- **数量**: 最多获取50个视频进行随机选择
- **字段**: 使用`videoUrl`和`dreamTitle`

### 备用在线视频
当数据库中没有可用视频时，系统会从以下免费视频中随机选择：

1. **Big Buck Bunny** - 奇幻世界主题
2. **Elephant's Dream** - 象之梦主题
3. **For Bigger Blazes** - 火焰之舞主题
4. **Sintel** - 龙之传说主题

所有视频均来自Google的公共视频存储桶，确保稳定可访问。

## 用户体验特性

### 1. 智能加载
- 显示加载动画和提示文字
- 避免空白页面，提供视觉反馈

### 2. 错误处理
- 网络错误时自动使用默认视频
- 视频加载失败时提供友好提示

### 3. 随机性
- 每次打开都可能看到不同的视频
- 增加用户的新鲜感和探索欲

### 4. 完整控制
- 支持播放/暂停
- 支持全屏播放
- 支持音量控制
- 支持播放速度调节
- 支持进度条拖拽

## API 依赖

### 梦境视频API
```
GET /api/dream-videos?status=completed&limit=50
```

**响应格式**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "video_id",
      "dreamTitle": "飞翔的梦境",
      "videoUrl": "https://example.com/video.mp4",
      "status": "completed",
      "tags": ["梦境", "飞翔"],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1,
    "pages": 1
  }
}
```

## 配置选项

### 视频获取参数
- `limit`: 获取视频数量上限（默认50）
- `status`: 视频状态筛选（默认completed）

### 备用视频列表
可以通过修改`freeVideos`数组来添加或更换备用视频：

```typescript
const freeVideos = [
  {
    url: '视频URL',
    title: '视频标题'
  },
  // 添加更多视频...
]
```

## 性能优化

### 1. 异步加载
- 视频获取不阻塞页面渲染
- 使用loading状态提供用户反馈

### 2. 错误恢复
- 多层级的错误处理机制
- 确保用户始终能看到视频内容

### 3. 资源管理
- 合理的视频数量限制
- 避免一次性加载过多数据

## 扩展建议

### 1. 缓存机制
- 可以添加本地缓存，避免重复请求
- 缓存用户偏好的视频类型

### 2. 个性化推荐
- 根据用户的梦境类型推荐相关视频
- 基于用户行为优化推荐算法

### 3. 视频预加载
- 在用户浏览梦境详情时预加载视频
- 提供更流畅的播放体验

### 4. 多分辨率支持
- 根据网络状况自动选择视频质量
- 提供手动质量选择选项

## 故障排除

### 常见问题

1. **视频无法播放**
   - 检查网络连接
   - 确认视频URL是否有效
   - 查看浏览器控制台错误信息

2. **加载时间过长**
   - 检查API响应时间
   - 确认数据库连接状态
   - 考虑增加超时处理

3. **随机性不够**
   - 增加数据库中的视频数量
   - 检查随机算法实现
   - 考虑添加权重机制

### 调试技巧

- 查看浏览器控制台日志
- 使用网络面板检查API请求
- 测试不同网络环境下的表现

## 总结

这个功能提供了智能的视频播放体验：

✅ **智能资源选择** - 优先使用数据库视频，备用在线视频
✅ **流畅用户体验** - 加载状态、错误处理、完整控制
✅ **随机性和新鲜感** - 每次都可能看到不同内容
✅ **稳定可靠** - 多层级错误处理，确保始终可用
✅ **易于扩展** - 清晰的架构，便于添加新功能

用户现在可以享受到更丰富的梦境视觉化体验，无论是真实生成的梦境视频还是精选的艺术视频，都能为梦境解析增添更多的沉浸感。

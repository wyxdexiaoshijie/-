# 星空梦境应用 - 缓存系统说明

## 概述

为了优化用户体验，避免频繁请求外部API和数据库，星空梦境应用实现了一套完整的缓存系统。该系统主要用于缓存内容页的数据，包括音乐、视频和助眠师信息，缓存时间为1分钟。

## 缓存架构

### 1. 全局缓存服务 (`CacheService`)

位置：`lib/services/cacheService.ts`

**核心功能：**
- 基于内存的键值对缓存
- 自动过期机制
- 缓存统计和清理
- 支持自定义缓存时长

**主要方法：**
```typescript
// 设置缓存
globalCache.set(key, data, duration)

// 获取缓存
const data = globalCache.get(key)

// 检查缓存是否有效
const isValid = globalCache.has(key)

// 获取剩余时间
const remainingTime = globalCache.getRemainingTime(key)
```

### 2. 内容页缓存管理器 (`ContentPageCacheManager`)

位置：`lib/services/cacheService.ts`

**功能：**
- 管理内容页的所有数据缓存
- 统一的缓存键管理
- 批量数据缓存和获取

**使用示例：**
```typescript
// 获取所有缓存数据
const cachedData = ContentPageCacheManager.getAllCachedData()

// 设置所有缓存数据
ContentPageCacheManager.setAllCachedData({
  music: musicData,
  videos: videoData,
  sleepMasters: sleepMastersData
})

// 检查是否有有效缓存
const hasCache = ContentPageCacheManager.hasValidCache()
```

### 3. 音乐缓存服务 (`MusicCacheService`)

位置：`lib/services/musicCacheService.ts`

**功能：**
- 专门处理网易云音乐API的缓存
- 支持重试机制和错误处理
- 预加载和按需加载
- 默认数据回退机制

**API集成：**
- 网易云音乐API：`https://api.uomg.com/api/rand.music`
- 支持多个音乐分类：热歌榜、新歌榜、飙升榜、抖音榜
- 自动处理CORS和网络错误

## 缓存策略

### 缓存时长
- **默认缓存时间：** 60秒（1分钟）
- **清理周期：** 每5分钟自动清理过期缓存

### 缓存键规则
```typescript
const CONTENT_CACHE_KEYS = {
  MUSIC: 'content_page_music',
  VIDEOS: 'content_page_videos',
  SLEEP_MASTERS: 'content_page_sleep_masters',
  ALL_CONTENT: 'content_page_all_data'
}
```

### 数据获取流程
1. **检查缓存：** 优先从缓存获取数据
2. **缓存命中：** 直接返回缓存数据，显示剩余时间
3. **缓存未命中：** 并行请求所有API
4. **数据处理：** 格式化和验证数据
5. **缓存存储：** 将新数据存入缓存
6. **错误处理：** 使用默认数据作为回退

## 使用方法

### 在组件中使用缓存

```typescript
import { ContentPageCacheManager } from "@/lib/services/cacheService"
import { MusicCacheService } from "@/lib/services/musicCacheService"

// 检查缓存
const cachedData = ContentPageCacheManager.getAllCachedData()
if (cachedData) {
  // 使用缓存数据
  setMusic(cachedData.music)
  setVideos(cachedData.videos)
  setSleepMasters(cachedData.sleepMasters)
  return
}

// 获取新数据
const musicData = await MusicCacheService.getMusicData()
```

### 预加载数据

在应用启动时预加载音乐数据：

```typescript
// app/page.tsx
useEffect(() => {
  MusicCacheService.preloadMusicData().catch(error => {
    console.warn('预加载音乐数据失败:', error)
  })
}, [])
```

## 调试工具

### 缓存调试面板

位置：`components/cache-debug-panel.tsx`

**功能：**
- 实时显示缓存状态
- 缓存剩余时间倒计时
- 手动清除和刷新缓存
- 缓存统计信息

**使用方法：**
1. 点击右上角的"🔧 缓存调试"按钮
2. 查看缓存状态和剩余时间
3. 使用清除/刷新按钮管理缓存

### 控制台日志

缓存系统会在控制台输出详细的日志信息：

```
📦 使用缓存数据，剩余时间: 45秒
🔄 缓存已过期或不存在，正在获取新数据...
🎵 音乐数据已缓存，缓存时长: 60秒
💾 数据已缓存，缓存时长: 60秒
```

## 性能优化

### 1. 减少API请求
- 1分钟内的重复访问直接使用缓存
- 避免频繁的网络请求
- 减少服务器负载

### 2. 并行数据获取
- 同时请求音乐、视频、助眠师数据
- 提高数据加载速度

### 3. 错误处理
- 网络错误时使用默认数据
- 重试机制确保数据获取成功
- 优雅降级，不影响用户体验

### 4. 内存管理
- 自动清理过期缓存
- 避免内存泄漏
- 定期垃圾回收

## 配置选项

### 修改缓存时长

```typescript
// 在 cacheService.ts 中修改
private static readonly CACHE_DURATION = 60 * 1000 // 1分钟

// 或者在调用时指定
globalCache.set(key, data, 120 * 1000) // 2分钟
```

### 添加新的缓存类型

```typescript
// 1. 在 CONTENT_CACHE_KEYS 中添加新键
export const CONTENT_CACHE_KEYS = {
  // ... 现有键
  NEW_DATA: 'content_page_new_data'
} as const

// 2. 在 ContentPageCacheManager 中添加方法
static getNewDataCache(): any[] | null {
  return globalCache.get<any[]>(CONTENT_CACHE_KEYS.NEW_DATA)
}

static setNewDataCache(data: any[]): void {
  globalCache.set(CONTENT_CACHE_KEYS.NEW_DATA, data, this.CACHE_DURATION)
}
```

## 注意事项

1. **浏览器刷新：** 缓存数据会丢失，需要重新获取
2. **内存限制：** 大量数据可能影响性能，建议控制缓存大小
3. **数据一致性：** 缓存期间数据可能不是最新的
4. **网络环境：** 弱网环境下可能需要调整超时时间

## 故障排除

### 常见问题

1. **缓存不生效**
   - 检查缓存键是否正确
   - 确认缓存时间未过期
   - 查看控制台错误信息

2. **数据获取失败**
   - 检查网络连接
   - 确认API地址正确
   - 查看CORS设置

3. **内存占用过高**
   - 手动清理缓存
   - 减少缓存时长
   - 限制缓存数据大小

### 调试步骤

1. 打开缓存调试面板
2. 查看缓存状态和剩余时间
3. 检查控制台日志
4. 尝试清除和刷新缓存
5. 重新加载页面测试

## 更新日志

### v1.0.0 (2024-01-XX)
- ✅ 实现基础缓存系统
- ✅ 添加内容页数据缓存
- ✅ 集成网易云音乐API缓存
- ✅ 创建缓存调试面板
- ✅ 添加预加载功能
- ✅ 完善错误处理和重试机制

---

**开发团队：** 星空梦境开发组
**最后更新：** 2024年1月
**版本：** v1.0.0

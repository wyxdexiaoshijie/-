# 梦境视频生成功能说明

## 功能概述

本应用集成了AI视频生成功能，用户可以根据梦境描述生成相应的视频内容。视频生成使用美团AI的Veo 2.0模型，能够创建高质量、富有想象力的视频内容。

## 技术架构

### 1. 视频生成服务 (`lib/services/videoService.ts`)

包含三个主要功能：

- **submitVideoGeneration**: 提交视频生成任务
- **queryVideoGenerationStatus**: 查询任务状态
- **waitForVideoGeneration**: 轮询等待视频生成完成

### 2. 频率控制机制 (`lib/config/apiLimits.ts`)

- **RateLimiter类**: 智能请求频率控制
- **重试策略**: 指数退避和线性退避
- **配置管理**: 集中管理API限制参数

### 3. 集成组件 (`components/dream-ai-page.tsx`)

在梦境AI页面中集成了视频生成功能，包括：

- 视频生成状态管理
- 用户界面状态指示器
- 视频播放器组件
- 错误处理和重试机制

### 4. 用户提示组件 (`components/api-limit-notice.tsx`)

- 显示API使用限制信息
- 友好的用户提示界面
- 可配置的提示类型

### 5. 频率限制等待组件 (`components/rate-limit-wait.tsx`)

- 实时倒计时显示
- 模型特定的限制信息
- 自动重试功能
- 友好的等待提示

### 6. TPM/RPM限制提示组件 (`components/tpm-rpm-limit-notice.tsx`)

- TPM超限提示和处理
- RPM超限提示和处理
- 应用级别限制提示
- 智能等待和重试机制

## API 接口

### 提交生成任务

```typescript
POST https://aigc.sankuai.com/v1/openai/native/chat/completions
```

**请求头：**
```
Authorization: Bearer {API_KEY}
Content-Type: application/json
```

**请求体：**
```json
{
  "model": "veo-2.0-generate-001",
  "messages": [
    {
      "role": "user",
      "content": [
        {
          "type": "text",
          "text": "生成一只小猫在阳光下玩耍的视频"
        }
      ]
    }
  ]
}
```

### 查询任务状态

```typescript
POST https://aigc.sankuai.com/v1/task/query
```

**请求体：**
```json
{
  "model": "veo-2.0-generate-001",
  "task_id": "任务ID"
}
```

## 使用流程

### 1. 用户描述梦境
用户在聊天界面中描述自己的梦境内容。

### 2. 选择视频生成服务
用户点击"梦境还原"按钮，系统会提示消费50星币。

### 3. 生成过程
1. **提交阶段**: 系统构建视频生成提示词并提交任务
2. **处理阶段**: AI模型开始生成视频内容
3. **完成阶段**: 视频生成完成，用户可以观看

### 4. 状态指示
- 🎬 正在提交任务
- ⏳ 正在生成中
- ✅ 生成完成
- ❌ 生成失败

## 配置说明

### API密钥
在 `lib/services/videoService.ts` 中配置：
```typescript
const API_KEY = 'your_api_key_here';
```

### 模型参数
支持多种模型，每种模型有不同的限制：
- `veo-2.0-generate-001`: 每分钟最多5次请求
- `veo-3.0-generate-preview`: 每分钟最多3次请求

### 频率限制配置
```typescript
VIDEO_GENERATION: {
  'veo-2.0-generate-001': {
    MIN_INTERVAL: 12000,         // 12秒间隔 (每分钟5次 = 每12秒1次)
    POLL_INTERVAL: 10000,        // 10秒
    BASE_DELAY: 2000,            // 2秒基础延迟
  },
  'veo-3.0-generate-preview': {
    MIN_INTERVAL: 60000,         // 1分钟间隔 (每分钟1次)
    POLL_INTERVAL: 15000,        // 15秒
    BASE_DELAY: 3000,            // 3秒基础延迟
  }
}
```

### 智能频率控制
- 模型特定的频率限制器
- 全局频率限制状态管理
- TPM（每分钟令牌数）限制处理
- RPM（每分钟请求数）限制处理
- 应用级别限制管理
- 并发请求控制
- 自动等待和重试机制
- 指数退避策略
- 实时频率限制提示组件

### 超时设置
- 最大等待时间: 5分钟
- 轮询间隔: 根据模型自动调整

## 错误处理

### 常见错误类型
1. **API请求失败**: 网络问题或API密钥无效
2. **任务提交失败**: 参数错误或服务不可用
3. **生成超时**: 视频生成时间过长
4. **生成失败**: AI模型处理失败

### 重试机制
- 失败后显示重试按钮
- 用户可以重新提交生成任务

## 测试

使用 `test-video-service.js` 文件测试API连接：

```bash
node test-video-service.js
```

## 注意事项

1. **API频率限制**: 
   - veo-2.0模型：每12秒可发起1次请求
   - veo-3.0模型：每1分钟可发起1次请求
   - 系统采用"请求一次，等待间隔"策略
   - 自动计算剩余等待时间，用户友好提示

2. **成本控制**: 每次视频生成都会消耗星币
3. **内容审核**: 生成的视频内容需要符合平台规范
4. **用户体验**: 视频生成可能需要几分钟时间，需要适当的等待提示
5. **错误处理**: 系统会自动处理网络错误和API限制，提供友好的错误提示

## 未来优化

1. **批量生成**: 支持同时生成多个视频
2. **模板系统**: 提供预设的视频风格模板
3. **进度条**: 显示更详细的生成进度
4. **缓存机制**: 缓存已生成的视频内容
5. **质量选择**: 支持不同质量的视频生成选项

# Sora模型修复说明

## 问题描述

在使用Sora模型时，出现了"缺少请求头参数"的错误。错误信息显示：

```json
{
    "width": 480,
    "height": 480,
    "n_seconds": 5,
    "model": "sora",
    "messages": [
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "金毛犬"
                }
            ]
        }
    ]
}
```

## 问题原因

Sora模型需要特定的请求参数，包括：
- `width`: 视频宽度
- `height`: 视频高度  
- `n_seconds`: 视频时长
- `model`: 模型名称
- `messages`: 用户提示词

之前的实现没有为Sora模型提供这些必需的参数。

## 解决方案

### 1. 创建了Sora模型配置常量

在 `lib/constants.ts` 中添加了：

```typescript
export const SORA_CONFIG = {
  width: 480,
  height: 480,
  n_seconds: 5,
  model: AI_MODEL.SORA,
  max_prompt_length: 1000,
  supported_aspect_ratios: ['1:1', '16:9', '9:16'],
  supported_durations: [3, 5, 10, 15, 30]
};
```

### 2. 更新了videoService.ts

修改了 `submitVideoGeneration` 函数，根据模型类型构建不同的请求体：

```typescript
if (model === AI_MODEL.SORA) {
  // Sora模型需要特定的请求格式
  requestBody = {
    width: SORA_CONFIG.width,
    height: SORA_CONFIG.height,
    n_seconds: SORA_CONFIG.n_seconds,
    model: model,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: request.prompt
          }
        ]
      }
    ]
  };
} else {
  // 其他模型使用标准格式
  requestBody = {
    model: model,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: request.prompt
          }
        ]
      }
    ]
  };
}
```

### 3. 更新了utils.ts

修改了 `openAICustom` 函数，为Sora模型添加特殊处理：

```typescript
if (customModel === 'sora') {
  // Sora模型需要特定的请求格式
  requestBody = {
    width: SORA_CONFIG.width,
    height: SORA_CONFIG.height,
    n_seconds: SORA_CONFIG.n_seconds,
    model: customModel,
    messages: messages,
    stream: stream,
  };
} else {
  // 其他模型使用标准格式
  requestBody = {
    model: customModel,
    messages: messages,
    stream: stream,
  };
}
```

## 支持的配置选项

### 视频尺寸
- 默认: 480x480 (正方形)
- 支持: 1920x1080 (横屏), 1080x1920 (竖屏) 等

### 视频时长
- 支持: 3, 5, 10, 15, 30 秒
- 默认: 5 秒

### 宽高比
- 1:1 (正方形)
- 16:9 (横屏)
- 9:16 (竖屏)

## 使用方法

### 基本用法
```typescript
import { submitVideoGeneration } from '@/lib/services/videoService';
import { AI_MODEL } from '@/lib/constants';

const result = await submitVideoGeneration({
  prompt: "金毛犬在草地上奔跑",
  model: AI_MODEL.SORA
});
```

### 自定义配置
```typescript
// 可以通过修改 SORA_CONFIG 来自定义参数
import { SORA_CONFIG } from '@/lib/constants';

// 修改配置
SORA_CONFIG.width = 1920;
SORA_CONFIG.height = 1080;
SORA_CONFIG.n_seconds = 10;
```

## 测试

运行测试脚本验证配置：

```bash
node test-sora-config.js
```

## 注意事项

1. **参数必需**: Sora模型必须包含 `width`、`height`、`n_seconds` 参数
2. **尺寸限制**: 确保尺寸在API支持的范围内
3. **时长限制**: 时长必须在支持的时长列表中选择
4. **提示词长度**: 提示词不应超过 `max_prompt_length` 限制

## 后续优化建议

1. **动态配置**: 允许用户选择不同的视频尺寸和时长
2. **参数验证**: 添加参数有效性检查
3. **错误处理**: 改进错误信息，提供更详细的参数要求说明
4. **配置持久化**: 保存用户的偏好设置
5. **批量生成**: 支持同时生成多个不同配置的视频

## 相关文件

- `lib/constants.ts` - Sora模型配置常量
- `lib/services/videoService.ts` - 视频生成服务
- `lib/utils.ts` - 通用AI调用工具
- `test-sora-config.js` - 配置测试脚本

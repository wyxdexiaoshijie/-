# 视频生成调试指南

## 问题描述

接口可以正常调用，但是没有获取到对应的视频资源。

## 可能的原因

1. **任务ID获取失败** - 无法从API响应中提取任务ID
2. **任务状态查询失败** - 轮询查询任务状态时出错
3. **视频生成时间过长** - 超过了最大等待时间
4. **API响应格式不匹配** - 实际响应格式与预期不符
5. **轮询配置不当** - 轮询间隔或最大等待时间设置不合理

## 调试步骤

### 1. 检查控制台日志

现在代码已经添加了详细的调试日志，请查看浏览器控制台：

```
Sora模型响应数据: {...}
响应内容: ...
从响应内容中提取到task_id: ...
任务 xxx 状态查询响应: {...}
任务 xxx 正在处理中...
```

### 2. 运行测试脚本

使用提供的测试脚本来调试整个流程：

```bash
node test-video-generation.js
```

测试脚本会：
- 提交视频生成任务
- 查询任务状态
- 轮询等待完成
- 显示详细的调试信息

### 3. 检查API响应格式

如果任务ID获取失败，请检查API响应的实际格式：

```json
// 可能的响应格式1
{
  "choices": [
    {
      "message": {
        "content": "任务已提交，task_id: abc123"
      }
    }
  ]
}

// 可能的响应格式2
{
  "task_id": "abc123",
  "status": "submitted"
}

// 可能的响应格式3
{
  "id": "abc123",
  "status": "processing"
}
```

## 常见问题及解决方案

### 问题1: 无法获取任务ID

**症状**: 控制台显示"无法获取任务ID，请检查API响应格式"

**解决方案**:
1. 检查控制台中的"Sora模型响应数据"
2. 确认响应中是否包含任务ID信息
3. 如果格式不同，更新代码中的字段名匹配

### 问题2: 任务状态查询失败

**症状**: 控制台显示"查询任务状态失败"

**解决方案**:
1. 检查API密钥是否有效
2. 确认任务ID格式是否正确
3. 检查网络连接和API服务状态

### 问题3: 视频生成超时

**症状**: 控制台显示"请求超时，请稍后重试"

**解决方案**:
1. 增加 `MAX_WAIT_TIME` 配置
2. 减少 `POLL_INTERVAL` 配置
3. 检查API服务的实际处理时间

## 配置优化

### Sora模型配置

```typescript
'sora': {
  MIN_INTERVAL: 30000,      // 30秒间隔
  POLL_INTERVAL: 8000,      // 8秒轮询一次
  MAX_WAIT_TIME: 600000,    // 10分钟最大等待时间
  RETRY_ATTEMPTS: 5,        // 5次重试
  BASE_DELAY: 2000,         // 2秒基础延迟
}
```

### 自定义配置

```typescript
// 在调用时覆盖默认配置
const result = await waitForVideoGeneration(
  taskId, 
  AI_MODEL.SORA,
  900000,  // 15分钟最大等待时间
  5000     // 5秒轮询间隔
);
```

## 调试工具

### 1. 控制台日志

代码已添加详细的日志输出，包括：
- API请求和响应数据
- 任务状态变化
- 错误信息和重试过程

### 2. 测试脚本

`test-video-generation.js` 提供完整的测试流程：
- 任务提交测试
- 状态查询测试
- 轮询等待测试
- 多提示词测试

### 3. 网络面板

使用浏览器开发者工具的网络面板：
- 查看API请求详情
- 检查响应状态码
- 分析请求头信息

## 最佳实践

### 1. 渐进式调试

1. 先测试任务提交
2. 再测试状态查询
3. 最后测试完整流程

### 2. 错误处理

```typescript
try {
  const result = await submitVideoGeneration(request);
  if (result.success) {
    // 处理成功情况
  } else {
    // 处理失败情况
    console.error('任务提交失败:', result.error);
  }
} catch (error) {
  console.error('发生异常:', error);
}
```

### 3. 超时设置

```typescript
// 根据实际需求设置合理的超时时间
const maxWaitTime = 10 * 60 * 1000; // 10分钟
const pollInterval = 5 * 1000;       // 5秒

const result = await waitForVideoGeneration(
  taskId, 
  model, 
  maxWaitTime, 
  pollInterval
);
```

## 联系支持

如果问题仍然存在，请提供：

1. **控制台日志** - 完整的错误信息和调试输出
2. **API响应数据** - 实际的API响应格式
3. **网络请求详情** - 请求头、状态码等信息
4. **复现步骤** - 详细的操作步骤

## 相关文件

- `lib/services/videoService.ts` - 视频生成服务
- `lib/config/apiLimits.ts` - API限制配置
- `test-video-generation.js` - 测试脚本
- `SORA_MODEL_FIX_README.md` - Sora模型修复说明

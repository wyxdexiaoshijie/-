# AI集成更新说明

## 概述
本次更新将所有chat页面替换为调用`openAICustom`函数，并使用统一的prompt系统。所有prompt都统一放在`lib/prompts.ts`文件中。

## 主要更改

### 1. 更新了 `lib/prompts.ts`
- 添加了新的AI场景prompt：
  - `TREE_HOLE_CHAT`: 树洞聊天AI
  - `STAR_CHAT`: 星图聊天AI  
  - `PRIVATE_CHAT`: 私聊AI
  - `SLEEP_MASTER_SERVICE`: 助眠师服务AI

### 2. 更新了 `lib/services/aiService.ts`
- 添加了新的AI模型配置
- 添加了新的AI服务方法（流式和非流式）
- 导出了新的便捷函数

### 3. 更新了 `components/chat-room.tsx`
- 替换`aiResponse`调用为`openAICustom`
- 根据`chatType`使用合适的prompt
- 支持流式AI回复

### 4. 更新了 `components/universal-chat.tsx`
- 替换模拟回复为`openAICustom`调用
- 根据`chatType`使用合适的prompt
- 支持流式AI回复

### 5. 更新了 `components/dream-ai-page.tsx`
- 替换硬编码的系统提示词为统一的prompt系统
- 使用`DREAM_INTERPRETATION` prompt

### 6. 更新了 `components/ai-chat-demo.tsx`
- 替换现有的AI调用为使用`openAICustom`
- 根据选择的AI类型使用对应的prompt

### 7. 清理了 `lib/utils.ts`
- 移除了不再需要的`aiResponse`函数

### 8. 🔧 修复了流式回复中的文字重叠问题
- 添加了`createStreamingAIHandler`工具函数
- 重新设计了流式回复的处理逻辑
- 确保每个chunk只被处理一次，避免重复添加

## 流式回复修复说明

### 问题描述
之前的流式回复实现存在文字重叠问题，例如：
```
在梦梦境境中中,,我们我们可以可以自自由
由翔翔,,探探内内心心深深处处的的秘
秘。。你你是否是否有有什什么么梦梦境境想
想分享分享或或者者解解读读呢呢??让让
我们我们起起上上心心灵灵的的旅旅程程吧
吧
```

### 问题原因
1. 每次收到chunk时都会触发状态更新
2. 状态更新逻辑有问题，导致chunk被重复添加
3. 没有正确管理流式消息的状态

### 解决方案
1. **创建了专门的流式处理工具** `createStreamingAIHandler`
2. **重新设计了流式逻辑**：
   - 第一个chunk创建新消息
   - 后续chunk更新现有消息的内容
   - 流式完成后清理标记
3. **统一了所有组件的流式处理方式**

### 修复后的效果
- ✅ 文字不再重叠
- ✅ 流式回复流畅自然
- ✅ 性能更好，状态更新更稳定
- ✅ 代码更清晰，易于维护

## 支持的AI场景

| 场景 | Prompt类型 | 描述 |
|------|------------|------|
| 解梦 | `DREAM_INTERPRETATION` | 专业的梦境解析师 |
| 助眠 | `SLEEP_GUIDANCE` | 睡眠治疗师和冥想引导师 |
| 心理咨询 | `PSYCHOLOGICAL_COUNSLING` | 专业的心理咨询师 |
| 音乐推荐 | `MUSIC_RECOMMENDATION` | 音乐治疗师和推荐专家 |
| 社交聊天 | `SOCIAL_CHAT` | 友善有趣的AI伙伴 |
| 生活建议 | `LIFE_ADVICE` | 智慧的生活导师 |
| 树洞聊天 | `TREE_HOLE_CHAT` | 温暖贴心的树洞倾听者 |
| 星图聊天 | `STAR_CHAT` | 充满想象力的星图聊天伙伴 |
| 私聊 | `PRIVATE_CHAT` | 贴心的私人聊天伙伴 |
| 助眠师服务 | `SLEEP_MASTER_SERVICE` | 专业的助眠师 |

## 使用方法

### 基本用法
```typescript
import { openAICustom } from "@/lib/utils";
import { createMessageArray } from "@/lib/prompts";

// 创建消息数组
const messages = createMessageArray('DREAM_INTERPRETATION', userMessage, conversationHistory);

// 调用AI接口
const response = await openAICustom(
  "gpt-3.5-turbo",
  messages,
  {
    stream: true,
    onStreamChunk: (chunk: string) => {
      // 处理流式回复
    }
  }
);
```

### 流式回复（推荐）
```typescript
import { createStreamingAIHandler } from "@/lib/utils";

// 创建流式处理工具
const streamingHandler = createStreamingAIHandler(
  (content: string, isStreaming: boolean) => {
    // 更新或创建消息
    updateMessage(content, isStreaming);
  },
  (finalContent: string) => {
    // 流式完成
    completeMessage(finalContent);
  }
);

// 调用AI接口
const response = await openAICustom(
  "gpt-3.5-turbo",
  messages,
  {
    stream: true,
    onStreamChunk: streamingHandler.handleChunk
  }
);

// 流式输出完成
streamingHandler.handleComplete();
```

### 非流式回复
```typescript
const response = await openAICustom(
  "gpt-3.5-turbo",
  messages,
  {
    stream: false
  }
);
```

## 注意事项

1. 所有AI调用都使用统一的`openAICustom`函数
2. 所有prompt都统一放在`lib/prompts.ts`中
3. 支持流式和非流式两种模式
4. 自动处理对话历史
5. 统一的错误处理机制
6. **流式回复使用`createStreamingAIHandler`避免文字重叠**

## 测试

### 测试流式回复修复
```bash
node test-streaming-fix.js
```

## 后续优化建议

1. 添加更多的AI场景和prompt
2. 优化prompt内容，提升AI回复质量
3. 添加prompt版本管理
4. 实现prompt的A/B测试
5. 添加用户反馈机制，持续优化prompt
6. **监控流式回复质量，持续优化用户体验**

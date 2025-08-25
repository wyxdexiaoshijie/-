# 全局视频任务管理系统

## 概述

全局视频任务管理系统是一个强大的视频生成任务管理解决方案，允许用户在任何页面提交视频生成任务，并在全局范围内跟踪任务状态，接收完成通知。

## 主要功能

### 🎯 核心特性

1. **全局任务管理**：在任何页面都可以查看和管理视频生成任务
2. **实时状态更新**：自动轮询任务状态，实时更新进度
3. **跨页面持久化**：任务状态在页面切换时保持不变
4. **智能通知系统**：任务完成时发送桌面通知和应用内通知
5. **任务分类管理**：按状态分类显示任务（进行中、已完成、失败）
6. **视频预览和下载**：支持在线预览和下载生成的视频

### 🚀 用户体验

- **浮动管理器**：右下角的浮动按钮，显示任务数量徽章
- **即时反馈**：任务提交后立即显示确认信息
- **状态可视化**：直观的进度条和状态图标
- **错误处理**：友好的错误提示和重试机制

## 系统架构

### 核心组件

1. **VideoTaskContext** (`lib/contexts/VideoTaskContext.tsx`)
   - 全局状态管理
   - 任务生命周期管理
   - 自动状态轮询

2. **GlobalVideoTaskManager** (`components/global-video-task-manager.tsx`)
   - 浮动任务管理界面
   - 任务列表和操作
   - 视频预览功能

3. **GlobalNotificationSystem** (`components/global-notification-system.tsx`)
   - 实时通知显示
   - 桌面通知集成
   - 通知交互功能

4. **AppLayout** (`components/app-layout.tsx`)
   - 应用布局包装器
   - 全局组件集成

## 使用方法

### 1. 应用集成

在你的应用根组件中使用 `AppLayout`：

```tsx
import AppLayout from '@/components/app-layout'

export default function RootLayout({ children }) {
  return (
    <AppLayout>
      {children}
    </AppLayout>
  )
}
```

### 2. 在组件中使用

```tsx
import { useVideoTasks } from '@/lib/contexts/VideoTaskContext'
import { AI_MODEL } from '@/lib/constants'

function MyComponent() {
  const { addTask, state } = useVideoTasks()

  const handleGenerateVideo = async () => {
    try {
      const taskId = await addTask(
        "一个美丽的日落场景，海浪轻拍沙滩",
        AI_MODEL.SORA
      )
      console.log('任务已提交:', taskId)
    } catch (error) {
      console.error('任务提交失败:', error)
    }
  }

  return (
    <div>
      <button onClick={handleGenerateVideo}>
        生成视频
      </button>
      <p>当前活跃任务: {state.activeTasks.length}</p>
    </div>
  )
}
```

### 3. 任务状态监控

```tsx
function TaskMonitor() {
  const { state } = useVideoTasks()

  return (
    <div>
      <h3>任务统计</h3>
      <ul>
        <li>总任务数: {state.tasks.length}</li>
        <li>进行中: {state.activeTasks.length}</li>
        <li>已完成: {state.completedTasks.length}</li>
        <li>失败: {state.failedTasks.length}</li>
      </ul>
    </div>
  )
}
```

## API 参考

### useVideoTasks Hook

```tsx
const {
  state,           // 当前状态
  addTask,         // 添加新任务
  removeTask,      // 删除任务
  retryTask,       // 重试失败任务
  clearCompleted,  // 清除已完成任务
  clearAll,        // 清除所有任务
  getTaskById      // 根据ID获取任务
} = useVideoTasks()
```

### 任务状态类型

```tsx
type TaskStatus = 'idle' | 'submitting' | 'processing' | 'completed' | 'failed' | 'timeout'

interface VideoTask {
  id: string
  prompt: string
  model: string
  status: TaskStatus
  taskId?: string
  videoUrl?: string
  error?: string
  createdAt: number
  completedAt?: number
  progress?: number
}
```

## 配置选项

### 轮询设置

系统会自动轮询活跃任务的状态，默认每10秒检查一次。可以在 `VideoTaskContext` 中修改：

```tsx
const interval = setInterval(async () => {
  // 检查任务状态
}, 10000) // 10秒间隔
```

### 通知权限

系统会自动请求桌面通知权限。用户可以在浏览器设置中管理通知权限。

## 最佳实践

### 1. 错误处理

```tsx
const handleSubmit = async () => {
  try {
    await addTask(prompt, model)
    // 成功处理
  } catch (error) {
    // 错误处理
    console.error('任务提交失败:', error)
    // 显示用户友好的错误信息
  }
}
```

### 2. 用户反馈

```tsx
const [isSubmitting, setIsSubmitting] = useState(false)

const handleSubmit = async () => {
  setIsSubmitting(true)
  try {
    await addTask(prompt, model)
    // 显示成功消息
  } finally {
    setIsSubmitting(false)
  }
}
```

### 3. 任务管理

```tsx
// 定期清理已完成的任务
useEffect(() => {
  const cleanup = setInterval(() => {
    if (state.completedTasks.length > 10) {
      clearCompleted()
    }
  }, 60000) // 每分钟检查一次

  return () => clearInterval(cleanup)
}, [state.completedTasks.length, clearCompleted])
```

## 故障排除

### 常见问题

1. **任务提交失败**
   - 检查网络连接
   - 验证API密钥
   - 检查模型可用性

2. **通知不显示**
   - 检查浏览器通知权限
   - 确认通知未被阻止

3. **状态不更新**
   - 检查轮询是否正常工作
   - 验证API响应格式

### 调试技巧

1. 打开浏览器开发者工具查看控制台日志
2. 检查网络请求状态
3. 验证Context Provider是否正确包装组件

## 扩展功能

### 自定义通知

```tsx
// 在VideoTaskContext中扩展通知功能
const showCustomNotification = (task: VideoTask) => {
  // 自定义通知逻辑
}
```

### 任务持久化

```tsx
// 将任务状态保存到localStorage
useEffect(() => {
  localStorage.setItem('videoTasks', JSON.stringify(state.tasks))
}, [state.tasks])
```

### 批量操作

```tsx
const batchRetry = () => {
  state.failedTasks.forEach(task => {
    retryTask(task.id)
  })
}
```

## 性能优化

1. **任务数量限制**：建议限制同时活跃的任务数量
2. **定期清理**：自动清理旧的已完成任务
3. **懒加载**：大量任务时使用虚拟滚动
4. **缓存优化**：缓存任务状态减少API调用

## 安全考虑

1. **API密钥保护**：确保API密钥安全存储
2. **输入验证**：验证用户输入的提示词
3. **权限控制**：实现适当的用户权限检查
4. **速率限制**：遵守API速率限制

## 更新日志

### v1.0.0
- 初始版本发布
- 基础任务管理功能
- 全局通知系统
- 视频预览和下载

## 贡献指南

欢迎提交问题和功能请求！请遵循以下步骤：

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 创建 Pull Request

## 许可证

MIT License

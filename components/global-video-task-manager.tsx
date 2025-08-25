'use client'

import React, { useState } from 'react'
import { useVideoTasks, VideoTask } from '@/lib/contexts/VideoTaskContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Play,
  Trash2,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  Video,
  Download,
  Eye,
  AlertCircle
} from 'lucide-react'

// 任务状态图标映射
const statusIcons = {
  idle: Clock,
  submitting: Clock,
  processing: RefreshCw,
  completed: CheckCircle,
  failed: XCircle,
  timeout: AlertCircle
}

// 任务状态颜色映射
const statusColors = {
  idle: 'bg-gray-500',
  submitting: 'bg-blue-500',
  processing: 'bg-yellow-500',
  completed: 'bg-green-500',
  failed: 'bg-red-500',
  timeout: 'bg-orange-500'
}

// 任务状态文本映射
const statusTexts = {
  idle: '待处理',
  submitting: '提交中',
  processing: '生成中',
  completed: '已完成',
  failed: '失败',
  timeout: '超时'
}

// 单个任务组件
function TaskItem({ task, onRetry, onRemove, onView }: {
  task: VideoTask
  onRetry: (id: string) => void
  onRemove: (id: string) => void
  onView: (task: VideoTask) => void
}) {
  const StatusIcon = statusIcons[task.status]
  const duration = task.completedAt ? task.completedAt - task.createdAt : Date.now() - task.createdAt
  const durationText = Math.floor(duration / 1000) + '秒'

  return (
    <Card className="mb-3">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <StatusIcon
                className={`w-4 h-4 ${task.status === 'processing' ? 'animate-spin' : ''}`}
              />
              <Badge
                variant="secondary"
                className={`${statusColors[task.status]} text-white`}
              >
                {statusTexts[task.status]}
              </Badge>
              <span className="text-xs text-gray-500">{durationText}</span>
            </div>

            <p className="text-sm text-gray-700 mb-2 line-clamp-2">
              {task.prompt}
            </p>

            <div className="text-xs text-gray-500 mb-2">
              模型: {task.model} | 创建时间: {new Date(task.createdAt).toLocaleString()}
            </div>

            {task.status === 'processing' && (
              <Progress value={task.progress || 30} className="w-full h-2" />
            )}

            {task.error && (
              <div className="text-xs text-red-500 mt-1 p-2 bg-red-50 rounded">
                {task.error}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1 ml-3">
            {task.status === 'completed' && task.videoUrl && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onView(task)}
                className="w-8 h-8 p-0"
              >
                <Eye className="w-4 h-4" />
              </Button>
            )}

            {(task.status === 'failed' || task.status === 'timeout') && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onRetry(task.id)}
                className="w-8 h-8 p-0"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() => onRemove(task.id)}
              className="w-8 h-8 p-0 text-red-500 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// 视频预览对话框
function VideoPreviewDialog({ task, open, onOpenChange }: {
  task: VideoTask | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  if (!task || !task.videoUrl) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>视频预览</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            <p><strong>提示词:</strong> {task.prompt}</p>
            <p><strong>模型:</strong> {task.model}</p>
            <p><strong>生成时间:</strong> {new Date(task.createdAt).toLocaleString()}</p>
          </div>

          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            <video
              src={task.videoUrl}
              controls
              className="w-full h-full"
              poster="/video-placeholder.jpg"
            >
              您的浏览器不支持视频播放
            </video>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => window.open(task.videoUrl, '_blank')}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              下载视频
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// 主组件
export default function GlobalVideoTaskManager() {
  const { state, removeTask, retryTask, clearCompleted, clearAll } = useVideoTasks()
  const [isOpen, setIsOpen] = useState(false)
  const [previewTask, setPreviewTask] = useState<VideoTask | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const handleViewTask = (task: VideoTask) => {
    setPreviewTask(task)
    setPreviewOpen(true)
  }

  const totalTasks = state.tasks.length
  const activeTasks = state.activeTasks.length
  const completedTasks = state.completedTasks.length
  const failedTasks = state.failedTasks.length

  return (
    <>
      {/* 浮动按钮 */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            className="fixed bottom-20 right-4 z-50 w-14 h-14 rounded-full shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            size="lg"
          >
            <div className="relative">
              <Video className="w-6 h-6" />
              {totalTasks > 0 && (
                <Badge
                  className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs bg-red-500"
                >
                  {totalTasks > 99 ? '99+' : totalTasks}
                </Badge>
              )}
            </div>
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              视频生成任务管理器
              <div className="flex gap-2 ml-auto">
                <Badge variant="outline">{totalTasks} 总计</Badge>
                {activeTasks > 0 && (
                  <Badge className="bg-yellow-500">{activeTasks} 进行中</Badge>
                )}
                {completedTasks > 0 && (
                  <Badge className="bg-green-500">{completedTasks} 已完成</Badge>
                )}
                {failedTasks > 0 && (
                  <Badge className="bg-red-500">{failedTasks} 失败</Badge>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 操作按钮 */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={clearCompleted}
                disabled={completedTasks === 0}
              >
                清除已完成
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                disabled={totalTasks === 0}
                className="text-red-500 hover:text-red-700"
              >
                清除全部
              </Button>
            </div>

            {/* 任务列表 */}
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="all">
                  全部 ({totalTasks})
                </TabsTrigger>
                <TabsTrigger value="active">
                  进行中 ({activeTasks})
                </TabsTrigger>
                <TabsTrigger value="completed">
                  已完成 ({completedTasks})
                </TabsTrigger>
                <TabsTrigger value="failed">
                  失败 ({failedTasks})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                <ScrollArea className="h-[400px]">
                  {state.tasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      暂无任务
                    </div>
                  ) : (
                    state.tasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onRetry={retryTask}
                        onRemove={removeTask}
                        onView={handleViewTask}
                      />
                    ))
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="active" className="mt-4">
                <ScrollArea className="h-[400px]">
                  {state.activeTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      暂无进行中的任务
                    </div>
                  ) : (
                    state.activeTasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onRetry={retryTask}
                        onRemove={removeTask}
                        onView={handleViewTask}
                      />
                    ))
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="completed" className="mt-4">
                <ScrollArea className="h-[400px]">
                  {state.completedTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      暂无已完成的任务
                    </div>
                  ) : (
                    state.completedTasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onRetry={retryTask}
                        onRemove={removeTask}
                        onView={handleViewTask}
                      />
                    ))
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="failed" className="mt-4">
                <ScrollArea className="h-[400px]">
                  {state.failedTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      暂无失败的任务
                    </div>
                  ) : (
                    state.failedTasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onRetry={retryTask}
                        onRemove={removeTask}
                        onView={handleViewTask}
                      />
                    ))
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* 视频预览对话框 */}
      <VideoPreviewDialog
        task={previewTask}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </>
  )
}

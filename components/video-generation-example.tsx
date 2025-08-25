'use client'

import React, { useState } from 'react'
import { useVideoTasks } from '@/lib/contexts/VideoTaskContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AI_MODEL } from '@/lib/constants'
import { Video, Plus, Loader2 } from 'lucide-react'

export default function VideoGenerationExample() {
  const { addTask, state } = useVideoTasks()
  const [prompt, setPrompt] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setIsSubmitting(true)
    try {
      const taskId = await addTask(prompt, AI_MODEL.SORA)
      console.log('任务已提交:', taskId)
      setPrompt('')
    } catch (error) {
      console.error('任务提交失败:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="w-5 h-5" />
            视频生成示例
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium mb-2">
                视频描述
              </label>
              <Input
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="描述你想要生成的视频内容..."
                className="w-full"
              />
            </div>
            <Button
              type="submit"
              disabled={!prompt.trim() || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  提交中...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  生成视频
                </>
              )}
            </Button>
          </form>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">任务统计</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {state.activeTasks.length}
                </div>
                <div className="text-sm text-gray-500">进行中</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {state.completedTasks.length}
                </div>
                <div className="text-sm text-gray-500">已完成</div>
              </div>
            </div>
          </div>

          {state.tasks.length > 0 && (
            <div className="pt-4 border-t">
              <h3 className="text-sm font-medium mb-3">最近任务</h3>
              <div className="space-y-2">
                {state.tasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{task.prompt}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(task.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        task.status === 'completed' ? 'default' :
                        task.status === 'failed' ? 'destructive' :
                        'secondary'
                      }
                    >
                      {task.status === 'completed' ? '完成' :
                       task.status === 'failed' ? '失败' :
                       task.status === 'processing' ? '生成中' :
                       '提交中'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-sm text-gray-600">
            <p>💡 提示：点击右下角的视频按钮可以查看所有任务的详细状态</p>
            <p>🔔 任务完成后会收到全局通知，无论你在哪个页面</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

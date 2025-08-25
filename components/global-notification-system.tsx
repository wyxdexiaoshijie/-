'use client'

import React, { useState, useEffect } from 'react'
import { useVideoTasks } from '@/lib/contexts/VideoTaskContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle,
  XCircle,
  X,
  Eye,
  Download,
  AlertCircle
} from 'lucide-react'

interface Notification {
  id: string
  type: 'success' | 'error' | 'info'
  title: string
  message: string
  taskId?: string
  videoUrl?: string
  timestamp: number
  duration?: number
}

export default function GlobalNotificationSystem() {
  const { state } = useVideoTasks()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [lastCompletedTasks, setLastCompletedTasks] = useState<string[]>([])
  const [lastFailedTasks, setLastFailedTasks] = useState<string[]>([])

  // 监听任务状态变化，生成通知
  useEffect(() => {
    // 检查新完成的任务
    const currentCompletedIds = state.completedTasks.map(task => task.id)
    const newCompletedIds = currentCompletedIds.filter(id => !lastCompletedTasks.includes(id))

    newCompletedIds.forEach(taskId => {
      const task = state.completedTasks.find(t => t.id === taskId)
      if (task) {
        addNotification({
          type: 'success',
          title: '视频生成完成！',
          message: `"${task.prompt.slice(0, 50)}${task.prompt.length > 50 ? '...' : ''}" 已成功生成`,
          taskId: task.id,
          videoUrl: task.videoUrl,
          duration: 8000 // 8秒后自动消失
        })
      }
    })

    // 检查新失败的任务
    const currentFailedIds = state.failedTasks.map(task => task.id)
    const newFailedIds = currentFailedIds.filter(id => !lastFailedTasks.includes(id))

    newFailedIds.forEach(taskId => {
      const task = state.failedTasks.find(t => t.id === taskId)
      if (task) {
        addNotification({
          type: 'error',
          title: '视频生成失败',
          message: `"${task.prompt.slice(0, 50)}${task.prompt.length > 50 ? '...' : ''}" 生成失败: ${task.error || '未知错误'}`,
          taskId: task.id,
          duration: 10000 // 10秒后自动消失
        })
      }
    })

    setLastCompletedTasks(currentCompletedIds)
    setLastFailedTasks(currentFailedIds)
  }, [state.completedTasks, state.failedTasks, lastCompletedTasks, lastFailedTasks])

  // 添加通知
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now()
    }

    setNotifications(prev => [newNotification, ...prev])

    // 自动移除通知
    if (notification.duration) {
      setTimeout(() => {
        removeNotification(newNotification.id)
      }, notification.duration)
    }

    // 显示浏览器通知
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico',
        tag: newNotification.id
      })
    }
  }

  // 移除通知
  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  // 查看视频
  const handleViewVideo = (videoUrl: string) => {
    window.open(videoUrl, '_blank')
  }

  // 下载视频
  const handleDownloadVideo = (videoUrl: string, taskId: string) => {
    const link = document.createElement('a')
    link.href = videoUrl
    link.download = `video_${taskId}.mp4`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (notifications.length === 0) {
    return null
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map(notification => (
        <Card
          key={notification.id}
          className={`shadow-lg border-l-4 ${
            notification.type === 'success'
              ? 'border-l-green-500 bg-green-50'
              : notification.type === 'error'
              ? 'border-l-red-500 bg-red-50'
              : 'border-l-blue-500 bg-blue-50'
          } animate-in slide-in-from-right duration-300`}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div className="flex-shrink-0 mt-0.5">
                  {notification.type === 'success' && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {notification.type === 'error' && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  {notification.type === 'info' && (
                    <AlertCircle className="w-5 h-5 text-blue-500" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-gray-900">
                      {notification.title}
                    </h4>
                    <Badge
                      variant="secondary"
                      className={`text-xs ${
                        notification.type === 'success'
                          ? 'bg-green-100 text-green-700'
                          : notification.type === 'error'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {notification.type === 'success' ? '完成' :
                       notification.type === 'error' ? '失败' : '信息'}
                    </Badge>
                  </div>

                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                    {notification.message}
                  </p>

                  <div className="text-xs text-gray-400">
                    {new Date(notification.timestamp).toLocaleTimeString()}
                  </div>

                  {/* 操作按钮 */}
                  {notification.type === 'success' && notification.videoUrl && (
                    <div className="flex gap-1 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewVideo(notification.videoUrl!)}
                        className="h-6 px-2 text-xs"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadVideo(notification.videoUrl!, notification.taskId!)}
                        className="h-6 px-2 text-xs"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        下载
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeNotification(notification.id)}
                className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

"use client"

import { useState, useEffect } from 'react'
import {
  formatRelativeTime,
  formatDateTime,
  formatDuration,
  formatSmartTime,
  formatChatTime,
  formatCommentTime,
  formatContentTime
} from '@/lib/utils/time-formatter'

export function TimeFormatDemo() {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // 创建不同时间点的示例数据
  const testDates = [
    { label: '刚刚', date: new Date(Date.now() - 10 * 1000) },
    { label: '1分钟前', date: new Date(Date.now() - 60 * 1000) },
    { label: '30分钟前', date: new Date(Date.now() - 30 * 60 * 1000) },
    { label: '2小时前', date: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    { label: '昨天', date: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    { label: '3天前', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { label: '1周前', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { label: '1个月前', date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    { label: '1年前', date: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
  ]

  const durationTests = [30, 90, 150, 3600, 3665, 7200]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 text-center">时间格式化演示</h1>

        {/* 当前时间显示 */}
        <div className="bg-slate-800/50 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">当前时间</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-300">
            <div>
              <span className="text-slate-400">标准格式：</span>
              <span className="ml-2">{formatDateTime(currentTime)}</span>
            </div>
            <div>
              <span className="text-slate-400">仅日期：</span>
              <span className="ml-2">{formatDateTime(currentTime, { format: 'date-only' })}</span>
            </div>
            <div>
              <span className="text-slate-400">仅时间：</span>
              <span className="ml-2">{formatDateTime(currentTime, { format: 'time-only' })}</span>
            </div>
            <div>
              <span className="text-slate-400">简短格式：</span>
              <span className="ml-2">{formatDateTime(currentTime, { format: 'short' })}</span>
            </div>
          </div>
        </div>

        {/* 相对时间格式化 */}
        <div className="bg-slate-800/50 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">相对时间格式化</h2>
          <div className="space-y-3">
            {testDates.map((test, index) => (
              <div key={index} className="flex justify-between items-center text-slate-300 border-b border-slate-700 pb-2">
                <span className="text-slate-400 w-20">{test.label}:</span>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 ml-4">
                  <div>
                    <span className="text-xs text-slate-500">相对时间：</span>
                    <div className="text-blue-400">{formatRelativeTime(test.date)}</div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">智能时间：</span>
                    <div className="text-green-400">{formatSmartTime(test.date)}</div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">聊天时间：</span>
                    <div className="text-yellow-400">{formatChatTime(test.date)}</div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">评论时间：</span>
                    <div className="text-purple-400">{formatCommentTime(test.date)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 时长格式化 */}
        <div className="bg-slate-800/50 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">时长格式化</h2>
          <div className="space-y-3">
            {durationTests.map((seconds, index) => (
              <div key={index} className="flex justify-between items-center text-slate-300 border-b border-slate-700 pb-2">
                <span className="text-slate-400 w-20">{seconds}秒:</span>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 ml-4">
                  <div>
                    <span className="text-xs text-slate-500">标准格式：</span>
                    <div className="text-blue-400">{formatDuration(seconds)}</div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">不显示小时：</span>
                    <div className="text-green-400">{formatDuration(seconds, { showHours: false })}</div>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">不补零：</span>
                    <div className="text-yellow-400">{formatDuration(seconds, { padZero: false })}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 实时更新示例 */}
        <div className="bg-slate-800/50 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-white mb-4">实时更新示例</h2>
          <div className="text-slate-300">
            <p className="mb-2">
              <span className="text-slate-400">页面加载时间：</span>
              <span className="ml-2 text-blue-400">{formatRelativeTime(new Date(Date.now() - 30000))}</span>
            </p>
            <p className="mb-2">
              <span className="text-slate-400">模拟评论时间：</span>
              <span className="ml-2 text-green-400">{formatCommentTime(new Date(Date.now() - 120000))}</span>
            </p>
            <p>
              <span className="text-slate-400">当前时间戳：</span>
              <span className="ml-2 text-purple-400 font-mono">{currentTime.getTime()}</span>
            </p>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="bg-slate-800/50 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-semibold text-white mb-4">使用说明</h2>
          <div className="text-slate-300 space-y-2 text-sm">
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatRelativeTime()</code> - 相对时间格式化（如：刚刚、5分钟前）</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatDateTime()</code> - 标准日期时间格式化，支持多种选项</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatDuration()</code> - 时长格式化（秒数转HH:MM:SS）</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatSmartTime()</code> - 智能时间格式化（自动选择最合适的格式）</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatChatTime()</code> - 聊天消息时间格式化</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatCommentTime()</code> - 评论时间格式化</p>
            <p><code className="bg-slate-700 px-2 py-1 rounded">formatContentTime()</code> - 内容创建时间格式化</p>
          </div>
        </div>
      </div>
    </div>
  )
}

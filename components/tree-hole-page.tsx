"use client"

import type React from "react"
import { useRef, useState, useEffect } from "react"
import { ArrowLeft, Send, Heart, Star } from "lucide-react"
import { apiManager } from "@/lib/utils/apiManager"

interface TreeHoleMessage {
  id: string;
  content: string;
  authorName: string;
  likes: number;
  replies: number;
  mood?: string;
  tags: string[];
  time: string;
  createdAt: string;
}

interface TreeHoleStats {
  totalMessages: number;
  todayMessages: number;
  totalReplies: number;
  todayWarmResponses: number;
  moodStats: Record<string, number>;
}

interface TreeHolePageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function TreeHolePage({ onBack, onNavigate }: TreeHolePageProps) {
  const [showMessages, setShowMessages] = useState(false)
  const [secretText, setSecretText] = useState("")
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationType, setAnimationType] = useState<"send" | "receive" | null>(null)
  const [initialTouchY, setInitialTouchY] = useState<number | null>(null)
  const [refreshTriggered, setRefreshTriggered] = useState(false)
  const [messages, setMessages] = useState<TreeHoleMessage[]>([])
  const [stats, setStats] = useState<TreeHoleStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sendingMessage, setSendingMessage] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 获取树洞消息
  const fetchMessages = async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await apiManager.get('/api/tree-hole?limit=20', {
        maxRetries: 2,
        timeout: 8000,
        retryCondition: (error) => {
          // 只对网络错误和5xx错误重试，不对4xx错误重试
          return error.status >= 500 || error.name === 'TimeoutError' || error.message?.includes('fetch');
        }
      })

      if (data.success) {
        setMessages(data.data)
      } else {
        setError(data.error || '获取消息失败')
      }
    } catch (err: any) {
      console.error('获取树洞消息失败:', err)
      if (err.message === '请求频率过高，请稍后再试') {
        setError('请求过于频繁，请稍后再试')
      } else if (err.name === 'TimeoutError') {
        setError('请求超时，请检查网络连接')
      } else {
        setError('网络错误，请稍后重试')
      }
    } finally {
      setLoading(false)
    }
  }

  // 获取统计信息
  const fetchStats = async () => {
    try {
      const data = await apiManager.get('/api/tree-hole/stats', {
        maxRetries: 1,
        timeout: 5000,
        dedupe: true // 统计信息可以去重
      })

      if (data.success) {
        setStats(data.data)
      }
    } catch (err) {
      console.error('获取统计信息失败:', err)
      // 统计信息失败不影响主要功能，静默处理
    }
  }

  // 发送消息
  const sendMessage = async (content: string) => {
    try {
      setSendingMessage(true)

      const data = await apiManager.post('/api/tree-hole', {
        content,
        isAnonymous: true,
        authorName: '匿名用户'
      }, {
        maxRetries: 1, // 发送消息只重试1次
        timeout: 10000,
        dedupe: false, // 发送消息不去重
        retryCondition: (error) => {
          // 只对网络错误重试，不对业务错误重试
          return error.name === 'TimeoutError' || error.message?.includes('fetch');
        }
      })

      if (data.success) {
        // 发送成功后刷新消息列表
        await fetchMessages()
        return true
      } else {
        setError(data.error || '发送失败')
        return false
      }
    } catch (err: any) {
      console.error('发送消息失败:', err)
      if (err.message === '请求频率过高，请稍后再试') {
        setError('发送过于频繁，请稍后再试')
      } else if (err.name === 'TimeoutError') {
        setError('发送超时，请重试')
      } else {
        setError('网络错误，发送失败')
      }
      return false
    } finally {
      setSendingMessage(false)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchStats()
  }, [])

  // 当显示消息列表时获取消息
  useEffect(() => {
    if (showMessages) {
      fetchMessages()
    }
  }, [showMessages])

  const handleSendSecret = async () => {
    if (!secretText.trim() || sendingMessage) return

    setAnimationType("send")
    setIsAnimating(true)

    // 发送消息到后端
    const success = await sendMessage(secretText)

    setTimeout(() => {
      setIsAnimating(false)
      if (success) {
        setSecretText("")
        // 可以添加成功提示
      }
    }, 2000)
  }

  const handleReceiveSecret = () => {
    setAnimationType("receive")
    setIsAnimating(true)

    setTimeout(() => {
      setIsAnimating(false)
      setShowMessages(true)
    }, 2000)
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    setInitialTouchY(touch.clientY)
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0]
    if (initialTouchY !== null && touch.clientY - initialTouchY > 50) {
      setRefreshTriggered(true)
    }
  }

  const handleTouchEnd = () => {
    if (refreshTriggered) {
      // 触发刷新逻辑
      console.log("Refresh triggered")
      // 这里可以添加刷新逻辑的代码
      setRefreshTriggered(false)
    }
    setInitialTouchY(null)
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (showMessages) {
      scrollToBottom()
    }
  }, [showMessages])

  if (showMessages) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-indigo-900 to-slate-900 relative overflow-hidden">
        {/* 中性化背景装饰 */}
        <div className="absolute inset-0">
          {/* 星星效果 */}
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-blue-300 text-xl animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
              }}
            >
              ✨
            </div>
          ))}
        </div>

        {/* 头部 */}
        <div className="relative z-10 flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/50 to-indigo-800/50 backdrop-blur-md">
          <button
            onClick={() => setShowMessages(false)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white flex items-center space-x-2">
            <Heart className="w-5 h-5 text-blue-400" />
            <span>心语信箱</span>
            <Heart className="w-5 h-5 text-blue-400" />
          </h1>
          <div className="w-10" />
        </div>

        {/* 消息列表 */}
        <div className="relative z-10 p-4">
          <div className="text-center text-blue-300 mb-6 flex items-center justify-center space-x-2">
            <Star className="w-4 h-4" />
            <span>下拉获取新的心语</span>
            <Star className="w-4 h-4" />
          </div>
          <div
            className="min-h-[200px] overflow-y-auto max-h-[60vh]"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {loading && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-blue-300">加载中...</p>
              </div>
            )}

            {error && (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">❌</div>
                <p className="text-red-400 mb-4">{error}</p>
                <button
                  onClick={fetchMessages}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  重新加载
                </button>
              </div>
            )}

            {!loading && !error && messages.length === 0 && (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">💝</div>
                <p className="text-blue-300">还没有心语消息</p>
                <p className="text-slate-400 text-sm mt-2">成为第一个分享心声的人吧</p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={message.id}
                onClick={() =>
                  onNavigate("chat", {
                    title: message.authorName || "匿名朋友",
                    subtitle: "树洞聊天",
                    chatType: "tree-hole",
                    chatId: `tree-hole-${message.id}`, // 为每个树洞消息生成唯一的聊天ID
                    initialMessages: [{
                      id: 1,
                      text: message.content,
                      sender: "other",
                      time: message.time
                    }],
                  })
                }
                className="flex items-center space-x-3 p-4 bg-gradient-to-r from-slate-800/30 to-indigo-800/20 backdrop-blur-sm rounded-2xl mb-3 hover:from-slate-700/40 hover:to-indigo-700/30 transition-all duration-300 cursor-pointer border border-slate-600/30 hover:border-slate-500/50"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center relative">
                  <span className="text-white text-lg">💝</span>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-400 rounded-full flex items-center justify-center">
                    <span className="text-xs">✨</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-white font-medium">神秘朋友</span>
                    <span className="text-blue-400">💙</span>
                  </div>
                  <p className="text-slate-200 text-sm line-clamp-2">{message.content}</p>
                </div>
                <span className="text-slate-300 text-xs">{message.time}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* 中性化背景 */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-indigo-900 to-slate-900">
        {/* 几何装饰 */}
        <div className="absolute top-10 left-10 w-20 h-12 bg-blue-400/20 rounded-lg rotate-12"></div>
        <div className="absolute top-20 right-20 w-16 h-10 bg-indigo-400/15 rounded-lg -rotate-6"></div>
        <div className="absolute top-32 left-1/3 w-24 h-14 bg-slate-400/10 rounded-lg rotate-3"></div>

        {/* 星星装饰 */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute text-blue-300 text-lg animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          >
            ⭐
          </div>
        ))}
      </div>

      {/* 主要内容 */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/50 to-indigo-800/50 backdrop-blur-md">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <h1 className="text-lg font-semibold text-white flex items-center space-x-2">
            <span>🌟</span>
            <span>心语树洞</span>
            <span>🌟</span>
          </h1>
          <button
            onClick={() => setShowMessages(true)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <Send className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* 中心内容 */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative">
          {/* 主图标 */}
          <div className="mb-8 relative">
            <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-6xl animate-bounce">
              🌙
            </div>
            <div className="absolute -top-2 -right-2 text-2xl animate-spin">✨</div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">分享你的心声</h2>
            <p className="text-slate-300 text-lg">
              今日已有 <span className="font-bold text-blue-400">{stats?.todayWarmResponses || 0}人</span> 收到温暖回应 💙
            </p>
            {stats && (
              <p className="text-slate-400 text-sm mt-2">
                共有 {stats.totalMessages} 条心语 • 今日新增 {stats.todayMessages} 条
              </p>
            )}
          </div>

          {/* 输入框 */}
          <div className="w-full max-w-sm mb-8 relative">
            <textarea
              value={secretText}
              onChange={(e) => setSecretText(e.target.value)}
              placeholder="告诉月亮你的心里话吧~ (´∀｀)♡"
              className="w-full h-32 p-4 bg-slate-800/40 backdrop-blur-sm border-2 border-slate-600/50 rounded-2xl text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
            <div className="absolute bottom-2 right-2 text-slate-400 text-sm">{secretText.length}/200</div>
          </div>

          {/* 动画效果 */}
          {isAnimating && (
            <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
              {animationType === "send" && <div className="text-6xl animate-ping">💌</div>}
              {animationType === "receive" && <div className="text-6xl animate-bounce">🎁</div>}
            </div>
          )}

          {/* 底部按钮 */}
          <div className="flex space-x-4 w-full max-w-sm">
            <button
              onClick={handleSendSecret}
              disabled={!secretText.trim() || isAnimating || sendingMessage}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 py-4 rounded-2xl text-white font-medium hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            >
              <div className="flex items-center justify-center space-x-2">
                <span>💌</span>
                <span>{sendingMessage ? '发送中...' : '发送心语'}</span>
              </div>
              <div className="text-xs mt-1">匿名分享</div>
            </button>
            <button
              onClick={handleReceiveSecret}
              disabled={isAnimating}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 py-4 rounded-2xl text-white font-medium hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            >
              <div className="flex items-center justify-center space-x-2">
                <span>🎁</span>
                <span>收取心语</span>
              </div>
              <div className="text-xs mt-1">剩余14条</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

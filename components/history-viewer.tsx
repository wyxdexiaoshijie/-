"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, MessageCircle, Video, Calendar, Clock, User, Eye, Heart } from "lucide-react"
import Image from "next/image"

interface ChatHistoryItem {
  _id: string
  userId: string
  username: string
  chatType: "tree-hole" | "star-map" | "sleep-master"
  title: string
  messages: Array<{
    id: number
    text: string
    sender: "user" | "other"
    time: string
  }>
  startTime: string
  endTime?: string
  duration: number
  createdAt: string
}

interface DreamVideoItem {
  _id: string
  userId: string
  username: string
  dreamContent: string
  dreamTitle: string
  videoUrl?: string
  thumbnailUrl?: string
  status: "pending" | "generating" | "completed" | "failed"
  tags: string[]
  likes: number
  views: number
  createdAt: string
}

interface HistoryViewerProps {
  onBack: () => void
  userId?: string
}

export function HistoryViewer({ onBack, userId = "68a35586121788306923e6a6" }: HistoryViewerProps) {
  const [activeTab, setActiveTab] = useState<"chats" | "videos">("chats")
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([])
  const [dreamVideos, setDreamVideos] = useState<DreamVideoItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedChat, setSelectedChat] = useState<ChatHistoryItem | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<DreamVideoItem | null>(null)

  // 获取聊天记录
  const fetchChatHistory = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/chat-history?userId=${userId}&limit=20`)
      const data = await response.json()

      if (data.success) {
        setChatHistory(data.data)
      }
    } catch (error) {
      console.error('获取聊天记录失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 获取梦境视频
  const fetchDreamVideos = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/dream-videos?userId=${userId}&limit=20`)
      const data = await response.json()

      if (data.success) {
        setDreamVideos(data.data)
      }
    } catch (error) {
      console.error('获取梦境视频失败:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === "chats") {
      fetchChatHistory()
    } else {
      fetchDreamVideos()
    }
  }, [activeTab, userId])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}分${remainingSeconds}秒`
  }

  const getChatTypeLabel = (type: string) => {
    switch (type) {
      case "tree-hole":
        return "树洞聊天"
      case "star-map":
        return "星图对话"
      case "sleep-master":
        return "助眠师服务"
      default:
        return "聊天"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "等待中"
      case "generating":
        return "生成中"
      case "completed":
        return "已完成"
      case "failed":
        return "失败"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-400"
      case "generating":
        return "text-blue-400"
      case "completed":
        return "text-green-400"
      case "failed":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  if (selectedChat) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 text-white">
        <div className="bg-slate-800/50 backdrop-blur-md p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSelectedChat(null)}
              className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg font-medium">{selectedChat.title}</h1>
              <p className="text-sm text-slate-300">
                {getChatTypeLabel(selectedChat.chatType)} • {formatDate(selectedChat.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {selectedChat.messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs px-4 py-3 rounded-2xl ${
                  message.sender === "user"
                    ? "bg-blue-500/80 text-white"
                    : "bg-white/10 text-white border border-white/20"
                }`}
              >
                <p className="text-sm">{message.text}</p>
                <p className="text-xs opacity-70 mt-1">{message.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (selectedVideo) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 text-white">
        <div className="bg-slate-800/50 backdrop-blur-md p-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSelectedVideo(null)}
              className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg font-medium">{selectedVideo.dreamTitle}</h1>
              <p className="text-sm text-slate-300">
                {formatDate(selectedVideo.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4">
          {selectedVideo.videoUrl && selectedVideo.status === "completed" ? (
            <div className="mb-6">
              <video
                controls
                className="w-full rounded-lg"
                poster={selectedVideo.thumbnailUrl}
              >
                <source src={selectedVideo.videoUrl} type="video/mp4" />
                您的浏览器不支持视频播放。
              </video>
            </div>
          ) : (
            <div className="bg-slate-800/50 rounded-lg p-8 text-center mb-6">
              <Video className="w-16 h-16 mx-auto mb-4 text-slate-400" />
              <p className="text-slate-300">
                视频状态: <span className={getStatusColor(selectedVideo.status)}>
                  {getStatusLabel(selectedVideo.status)}
                </span>
              </p>
            </div>
          )}

          <div className="bg-slate-800/30 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-medium mb-2">梦境内容</h3>
            <p className="text-slate-300">{selectedVideo.dreamContent}</p>
          </div>

          <div className="flex items-center justify-between text-sm text-slate-400">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>{selectedVideo.views}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Heart className="w-4 h-4" />
                <span>{selectedVideo.likes}</span>
              </div>
            </div>
            <div className="flex space-x-2">
              {selectedVideo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-purple-500/20 rounded-full text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 text-white">
      {/* 头部 */}
      <div className="bg-slate-800/50 backdrop-blur-md p-4">
        <div className="flex items-center space-x-3 mb-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-700/50 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-bold">历史记录</h1>
        </div>

        {/* 标签页 */}
        <div className="flex space-x-1 bg-slate-700/30 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("chats")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              activeTab === "chats"
                ? "bg-blue-500 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>聊天记录</span>
          </button>
          <button
            onClick={() => setActiveTab("videos")}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              activeTab === "videos"
                ? "bg-blue-500 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Video className="w-4 h-4" />
            <span>梦境视频</span>
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            <p className="mt-2 text-slate-300">加载中...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeTab === "chats" ? (
              chatHistory.length > 0 ? (
                chatHistory.map((chat) => (
                  <div
                    key={chat._id}
                    onClick={() => setSelectedChat(chat)}
                    className="bg-slate-800/30 rounded-lg p-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium mb-1">{chat.title}</h3>
                        <p className="text-sm text-slate-300 mb-2">
                          {getChatTypeLabel(chat.chatType)}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-slate-400">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(chat.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDuration(chat.duration)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MessageCircle className="w-3 h-3" />
                            <span>{chat.messages.length} 条消息</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>暂无聊天记录</p>
                </div>
              )
            ) : (
              dreamVideos.length > 0 ? (
                dreamVideos.map((video) => (
                  <div
                    key={video._id}
                    onClick={() => setSelectedVideo(video)}
                    className="bg-slate-800/30 rounded-lg p-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-16 h-16 bg-slate-700 rounded-lg flex items-center justify-center">
                        {video.thumbnailUrl ? (
                          <Image
                            src={video.thumbnailUrl}
                            alt={video.dreamTitle}
                            width={64}
                            height={64}
                            className="rounded-lg object-cover"
                          />
                        ) : (
                          <Video className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium mb-1">{video.dreamTitle}</h3>
                        <p className="text-sm text-slate-300 mb-2 line-clamp-2">
                          {video.dreamContent}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-slate-400">
                            <span className={getStatusColor(video.status)}>
                              {getStatusLabel(video.status)}
                            </span>
                            <div className="flex items-center space-x-1">
                              <Eye className="w-3 h-3" />
                              <span>{video.views}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="w-3 h-3" />
                              <span>{video.likes}</span>
                            </div>
                          </div>
                          <span className="text-xs text-slate-400">
                            {formatDate(video.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>暂无梦境视频</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}

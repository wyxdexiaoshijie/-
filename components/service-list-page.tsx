"use client"

import { useState } from "react"
import { ArrowLeft, MessageCircle, Phone, Clock, Star } from "lucide-react"
import Image from "next/image"

interface ServiceListPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function ServiceListPage({ onBack, onNavigate }: ServiceListPageProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">("current")

  // 模拟服务对象数据
  const currentServices = [
    {
      id: 1,
      user: {
        name: "小雨",
        avatar: "/user-avatar-1.png",
        age: 24,
        issue: "入睡困难",
      },
      startTime: "2024-01-15 20:30",
      duration: "45分钟",
      status: "进行中",
      sessionType: "语音通话",
      lastMessage: "谢谢老师，我感觉好多了",
      unreadCount: 2,
    },
    {
      id: 2,
      user: {
        name: "阿明",
        avatar: "/user-avatar-4.png",
        age: 28,
        issue: "焦虑失眠",
      },
      startTime: "2024-01-15 21:00",
      duration: "30分钟",
      status: "等待中",
      sessionType: "文字聊天",
      lastMessage: "老师您好，我想咨询一下...",
      unreadCount: 1,
    },
  ]

  const historyServices = [
    {
      id: 3,
      user: {
        name: "小慧",
        avatar: "/user-avatar-5.png",
        age: 26,
        issue: "多梦易醒",
      },
      startTime: "2024-01-14 22:00",
      duration: "60分钟",
      status: "已完成",
      sessionType: "语音通话",
      rating: 5,
      feedback: "老师很专业，帮助很大！",
    },
    {
      id: 4,
      user: {
        name: "大伟",
        avatar: "/diverse-user-avatar-set-2.png",
        age: 32,
        issue: "工作压力失眠",
      },
      startTime: "2024-01-13 20:15",
      duration: "40分钟",
      status: "已完成",
      sessionType: "文字聊天",
      rating: 4,
      feedback: "很有帮助，会继续预约",
    },
  ]

  const handleStartService = (service: any) => {
    onNavigate("chat", {
      title: service.user.name,
      subtitle: `助眠服务 - ${service.user.issue}`,
      avatar: service.user.avatar,
      chatType: "sleep-master",
      showCallButton: true,
      serviceInfo: service,
      initialMessages: [
        {
          id: 1,
          text: service.lastMessage,
          sender: "other",
          time: Date.now().toString(),
        },
      ],
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">服务列表</h1>
        <div className="w-10" />
      </div>

      {/* 标签切换 */}
      <div className="p-4">
        <div className="flex bg-slate-800/50 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("current")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "current" ? "bg-indigo-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            当前服务 ({currentServices.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "history" ? "bg-indigo-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            历史记录 ({historyServices.length})
          </button>
        </div>
      </div>

      {/* 当前服务 */}
      {activeTab === "current" && (
        <div className="px-4">
          <div className="space-y-4">
            {currentServices.map((service) => (
              <div key={service.id} className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="relative">
                    <Image
                      src={service.user.avatar || "/placeholder.svg?height=60&width=60&text=用户"}
                      alt={service.user.name}
                      width={60}
                      height={60}
                      className="rounded-full"
                    />
                    <div
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-800 ${
                        service.status === "进行中" ? "bg-green-500" : "bg-yellow-500"
                      }`}
                    ></div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-medium">{service.user.name}</h3>
                      <span className="text-slate-400 text-sm">• {service.user.age}岁</span>
                    </div>
                    <p className="text-slate-300 text-sm mb-1">问题：{service.user.issue}</p>
                    <div className="flex items-center space-x-4 text-slate-400 text-xs">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{service.startTime}</span>
                      </span>
                      <span>时长：{service.duration}</span>
                    </div>
                  </div>

                  <div
                    className={`px-3 py-1 rounded-full text-xs ${
                      service.status === "进行中"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}
                  >
                    {service.status}
                  </div>
                </div>

                {/* 最后消息 */}
                <div className="mb-4 p-3 bg-slate-700/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-300 text-sm">最新消息</span>
                    {service.unreadCount > 0 && (
                      <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">{service.unreadCount}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-white text-sm">{service.lastMessage}</p>
                </div>

                {/* 操作按钮 */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleStartService(service)}
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>继续聊天</span>
                  </button>

                  <button
                    onClick={() => alert(`正在呼叫${service.user.name}...`)}
                    className="flex-1 flex items-center justify-center space-x-2 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>语音通话</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {currentServices.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">💤</div>
              <h3 className="text-white text-lg font-medium mb-2">暂无当前服务</h3>
              <p className="text-slate-400">等待用户预约你的助眠服务</p>
            </div>
          )}
        </div>
      )}

      {/* 历史记录 */}
      {activeTab === "history" && (
        <div className="px-4">
          <div className="space-y-4">
            {historyServices.map((service) => (
              <div key={service.id} className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center space-x-4 mb-4">
                  <Image
                    src={service.user.avatar || "/placeholder.svg?height=50&width=50&text=用户"}
                    alt={service.user.name}
                    width={50}
                    height={50}
                    className="rounded-full"
                  />

                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-medium">{service.user.name}</h3>
                      <span className="text-slate-400 text-sm">• {service.user.age}岁</span>
                    </div>
                    <p className="text-slate-300 text-sm mb-1">问题：{service.user.issue}</p>
                    <div className="flex items-center space-x-4 text-slate-400 text-xs">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{service.startTime}</span>
                      </span>
                      <span>时长：{service.duration}</span>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center space-x-1 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < service.rating ? "text-yellow-400 fill-current" : "text-slate-600"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-slate-400 text-xs">{service.rating}/5</span>
                  </div>
                </div>

                {/* 用户反馈 */}
                <div className="p-3 bg-slate-700/30 rounded-lg">
                  <div className="text-slate-300 text-sm mb-1">用户反馈</div>
                  <p className="text-white text-sm">{service.feedback}</p>
                </div>
              </div>
            ))}
          </div>

          {historyServices.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-white text-lg font-medium mb-2">暂无历史记录</h3>
              <p className="text-slate-400">完成的服务记录会显示在这里</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

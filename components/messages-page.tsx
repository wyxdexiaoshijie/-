"use client"

import { useState } from "react"
import { ArrowLeft, Search, MoreVertical } from "lucide-react"
import Image from "next/image"

interface MessagesPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function MessagesPage({ onBack, onNavigate }: MessagesPageProps) {
  const [activeTab, setActiveTab] = useState("all")

  const tabs = [
    { id: "all", name: "全部", count: 12 },
    { id: "system", name: "系统", count: 3 },
    { id: "fans", name: "粉丝", count: 6 },
    { id: "stranger", name: "路人", count: 3 },
  ]

  const messages = [
    {
      id: 1,
      type: "system",
      avatar: "/interconnected-system.png",
      name: "系统通知",
      lastMessage: "您的VIP会员即将到期，请及时续费",
      time: "10:30",
      unread: 1,
      isOnline: false,
    },
    {
      id: 2,
      type: "fans",
      avatar: "/user-avatar-1.png",
      name: "梦境探索者",
      lastMessage: "谢谢你分享的梦境解析，很有帮助！",
      time: "09:45",
      unread: 2,
      isOnline: true,
    },
    {
      id: 3,
      type: "stranger",
      avatar: "/diverse-user-avatar-set-2.png",
      name: "星空漫步",
      lastMessage: "可以交流一下解梦心得吗？",
      time: "昨天",
      unread: 0,
      isOnline: false,
    },
    {
      id: 4,
      type: "system",
      avatar: "/interconnected-system.png",
      name: "活动通知",
      lastMessage: "新用户专享福利已到账，快来查看吧！",
      time: "昨天",
      unread: 0,
      isOnline: false,
    },
    {
      id: 5,
      type: "fans",
      avatar: "/diverse-user-avatars-3.png",
      name: "月光女神",
      lastMessage: "你的梦境分析太准了，想请教更多",
      time: "2天前",
      unread: 1,
      isOnline: true,
    },
  ]

  const filteredMessages = activeTab === "all" ? messages : messages.filter((msg) => msg.type === activeTab)

  const handleChatOpen = (message: any) => {
    if (message.type === "system") {
      // 系统消息直接显示详情
      alert("系统消息详情：" + message.lastMessage)
      return
    }

    // 进入聊天窗口
    onNavigate("universal-chat", {
      chatType: "private",
      targetUser: {
        id: message.id,
        name: message.name,
        avatar: message.avatar,
        isOnline: message.isOnline,
      },
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">我的消息</h1>
        <button className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <Search className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* 标签页 */}
      <div className="p-4">
        <div className="flex space-x-1 bg-slate-800/30 rounded-xl p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-blue-500 text-white"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/30"
              }`}
            >
              {tab.name}
              {tab.count > 0 && (
                <span className={`ml-1 text-xs ${activeTab === tab.id ? "text-blue-100" : "text-slate-400"}`}>
                  ({tab.count})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 消息列表 */}
      <div className="px-4 space-y-2">
        {filteredMessages.map((message) => (
          <div
            key={message.id}
            onClick={() => handleChatOpen(message)}
            className="flex items-center space-x-4 p-4 bg-slate-800/30 rounded-xl hover:bg-slate-700/30 transition-colors cursor-pointer"
          >
            <div className="relative">
              <Image
                src={message.avatar || "/placeholder.svg"}
                alt={message.name}
                width={50}
                height={50}
                className="rounded-full"
              />
              {message.isOnline && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-800" />
              )}
              {message.unread > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">{message.unread}</span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-white font-medium truncate">{message.name}</h3>
                <span className="text-slate-400 text-sm flex-shrink-0">{message.time}</span>
              </div>
              <p className={`text-sm truncate ${message.unread > 0 ? "text-white font-medium" : "text-slate-300"}`}>
                {message.lastMessage}
              </p>
            </div>

            <button className="p-2 hover:bg-slate-600/50 rounded-full transition-colors">
              <MoreVertical className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        ))}
      </div>

      {/* 空状态 */}
      {filteredMessages.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-white text-lg font-medium mb-2">暂无消息</h3>
          <p className="text-slate-400 text-sm">快去和其他用户互动吧</p>
        </div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { ArrowLeft, Users, MessageSquare } from "lucide-react"
import Image from "next/image"

interface FollowersListPageProps {
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function FollowersListPage({ onBack, onNavigate }: FollowersListPageProps) {
  const [activeTab, setActiveTab] = useState<"followers" | "following">("followers")

  const followers = [
    {
      id: 1,
      name: "梦境探索者",
      avatar: "/user-avatar-1.png",
      bio: "喜欢分享有趣的梦境故事",
      followTime: "3天前",
      isFollowingBack: true,
    },
    {
      id: 2,
      name: "星空漫步",
      avatar: "/diverse-user-avatar-set-2.png",
      bio: "专注于睡眠健康研究",
      followTime: "1周前",
      isFollowingBack: false,
    },
  ]

  const following = [
    {
      id: 3,
      name: "月光助眠师",
      avatar: "/diverse-user-avatars-3.png",
      bio: "专业助眠师，帮助大家改善睡眠",
      followTime: "2周前",
      isFollowingBack: true,
    },
  ]

  const currentList = activeTab === "followers" ? followers : following

  const handleViewProfile = (user: any) => {
    onNavigate("user-profile", { user })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">{activeTab === "followers" ? "粉丝列表" : "关注列表"}</h1>
        <div className="w-10" />
      </div>

      {/* 标签切换 */}
      <div className="p-4">
        <div className="flex bg-slate-800/30 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("followers")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "followers" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            粉丝 ({followers.length})
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "following" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            关注 ({following.length})
          </button>
        </div>
      </div>

      {/* 用户列表 */}
      <div className="px-4 space-y-3">
        {currentList.map((user) => (
          <div
            key={user.id}
            onClick={() => handleViewProfile(user)}
            className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30 hover:border-slate-600/50 transition-all cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <Image
                src={user.avatar || "/placeholder.svg"}
                alt={user.name}
                width={50}
                height={50}
                className="rounded-full border-2 border-white/20"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="text-white font-medium">{user.name}</h3>
                  {user.isFollowingBack && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full border border-blue-500/30">
                      互关
                    </span>
                  )}
                </div>
                <p className="text-slate-300 text-sm mb-2">{user.bio}</p>
                <p className="text-slate-400 text-xs">{user.followTime}关注</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onNavigate("chat", {
                    title: user.name,
                    subtitle: "私信聊天",
                    avatar: user.avatar,
                  })
                }}
                className="p-2 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        ))}

        {currentList.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">{activeTab === "followers" ? "还没有粉丝" : "还没有关注任何人"}</p>
          </div>
        )}
      </div>
    </div>
  )
}

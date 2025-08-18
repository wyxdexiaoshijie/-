"use client"

import { useState } from "react"
import { ArrowLeft, Heart, MessageSquare, Share, MoreHorizontal, Calendar, MapPin } from "lucide-react"
import Image from "next/image"

interface UserProfilePageProps {
  user: any
  onBack: () => void
  onNavigate: (page: string, data?: any) => void
}

export function UserProfilePage({ user, onBack, onNavigate }: UserProfilePageProps) {
  const [isFollowing, setIsFollowing] = useState(false)
  const [activeTab, setActiveTab] = useState<"dreams" | "likes">("dreams")

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>加载用户信息中...</p>
        </div>
      </div>
    )
  }

  const userDreams = [
    {
      id: 1,
      title: "飞翔在星空中的梦",
      content: "昨晚梦见自己在星空中自由飞翔，感觉特别美妙...",
      image: "/flying-dream-starry-night.png",
      likes: 234,
      comments: 45,
      time: "2天前",
    },
    {
      id: 2,
      title: "神秘的海底世界",
      content: "梦见了一个充满奇幻生物的海底世界...",
      image: "/mystical-ocean-depths.png",
      likes: 189,
      comments: 32,
      time: "5天前",
    },
  ]

  const handleFollow = () => {
    setIsFollowing(!isFollowing)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900 pb-20">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 bg-slate-800/50 backdrop-blur-md">
        <button onClick={onBack} className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">{user.name || "用户"}</h1>
        <button className="p-2 hover:bg-slate-700/50 rounded-full transition-colors">
          <MoreHorizontal className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* 用户信息 */}
      <div className="p-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-start space-x-4 mb-4">
            <Image
              src={user.avatar || "/placeholder.svg?height=80&width=80"}
              alt={user.name || "用户头像"}
              width={80}
              height={80}
              className="rounded-full border-3 border-white/30"
            />
            <div className="flex-1">
              <h2 className="text-xl font-bold text-white mb-2">{user.name || "匿名用户"}</h2>
              <p className="text-slate-300 text-sm mb-3">{user.bio || "这个用户很神秘，什么都没有留下..."}</p>

              <div className="flex items-center space-x-4 text-slate-400 text-sm mb-4">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>加入于 2023年8月</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{user.location || "未知"}</span>
                </div>
              </div>

              <div className="flex items-center space-x-6 mb-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{user.dreamCount || 156}</div>
                  <div className="text-slate-300 text-sm">梦境</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{user.followers || "1.2k"}</div>
                  <div className="text-slate-300 text-sm">粉丝</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{user.following || 234}</div>
                  <div className="text-slate-300 text-sm">关注</div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleFollow}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    isFollowing
                      ? "bg-slate-700 text-white hover:bg-slate-600"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  {isFollowing ? "已关注" : "关注"}
                </button>
                <button
                  onClick={() =>
                    onNavigate("chat", {
                      title: user.name || "用户",
                      subtitle: "私信聊天",
                      avatar: user.avatar,
                    })
                  }
                  className="px-6 py-3 bg-slate-700 rounded-xl text-white hover:bg-slate-600 transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
                <button className="px-6 py-3 bg-slate-700 rounded-xl text-white hover:bg-slate-600 transition-colors">
                  <Share className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 内容标签 */}
      <div className="px-4 mb-4">
        <div className="flex bg-slate-800/30 rounded-xl p-1">
          <button
            onClick={() => setActiveTab("dreams")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "dreams" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            梦境分享 ({userDreams.length})
          </button>
          <button
            onClick={() => setActiveTab("likes")}
            className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === "likes" ? "bg-blue-500 text-white" : "text-slate-300 hover:text-white"
            }`}
          >
            点赞内容
          </button>
        </div>
      </div>

      {/* 内容列表 */}
      <div className="px-4 space-y-4">
        {activeTab === "dreams" &&
          userDreams.map((dream) => (
            <div key={dream.id} className="bg-slate-800/30 rounded-2xl overflow-hidden">
              <Image
                src={dream.image || "/placeholder.svg?height=200&width=400"}
                alt={dream.title}
                width={400}
                height={200}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="text-white font-medium mb-2">{dream.title}</h3>
                <p className="text-slate-300 text-sm mb-3 line-clamp-2">{dream.content}</p>
                <div className="flex items-center justify-between text-slate-400 text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{dream.likes}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>{dream.comments}</span>
                    </div>
                  </div>
                  <span>{dream.time}</span>
                </div>
              </div>
            </div>
          ))}

        {activeTab === "likes" && (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-400">该用户的点赞内容不公开</p>
          </div>
        )}
      </div>
    </div>
  )
}
